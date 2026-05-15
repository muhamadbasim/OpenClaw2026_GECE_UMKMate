/**
 * UMKMate Biver Agent — Main Orchestration
 *
 * Full flow: validate → generate page → create subdomain → create product →
 * deploy → check payment → return result.
 * On failure: retry once → fallback to WhatsApp → notify owner.
 */

import { createBiverClient, slugify } from './biver-client.js';
import { generateWhatsAppFallbackUrl } from './fallback.js';
import { createAuditLogger, type AuditLogger } from './logger.js';
import { buildFailureMessage, sendWhatsAppNotification } from './notifier.js';
import { withRetry } from './retry-handler.js';
import type {
  AgentConfig,
  AgentResult,
  BiverPageResponse,
  BusinessContext,
  DeployResponse,
  ProductResponse,
  SubdomainResponse,
} from './types.js';
import { validateBusinessContext } from './validator.js';

export async function executeBiverAgent(
  input: unknown,
  config: AgentConfig,
): Promise<AgentResult> {
  const logger = createAuditLogger(config.logger);

  logger.logEvent('info', 'invocation_start', {
    correlation_id: logger.getCorrelationId(),
  });

  // ─── Step 1: Validate input ────────────────────────────────────────────────
  const validation = validateBusinessContext(input);

  if (!validation.success) {
    logger.logError('error', `Validation failed: ${validation.errors.join(', ')}`);
    throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
  }

  const context: BusinessContext = validation.data;
  logger.logEvent('info', 'validation_passed', { business_name: context.business_name });

  // ─── Step 2: Execute Biver API flow with retry ─────────────────────────────
  const client = createBiverClient(config.biver);
  const slug = slugify(context.business_name);

  try {
    const result = await withRetry(
      () => executeBiverFlow(client, context, slug, logger),
      config.retry,
    );

    logger.logResult(result);
    return result;
  } catch (error: unknown) {
    // ─── Step 3: Fallback flow ─────────────────────────────────────────────────
    const failureReason = error instanceof Error ? error.message : 'Unknown error';
    logger.logError('error', `Biver API failed after retry: ${failureReason}`);
    logger.logEvent('info', 'fallback_activated', { reason: failureReason });

    const phoneNumber = context.phone_number ?? '6281234567890'; // default fallback number
    const fallbackUrl = generateWhatsAppFallbackUrl(
      phoneNumber,
      context.business_name,
      context.product_description,
    );

    // Send notification (non-blocking)
    const notificationMessage = buildFailureMessage(context.business_name, failureReason);
    const notifResult = await sendWhatsAppNotification(
      phoneNumber,
      notificationMessage,
      config.notifier,
    );

    if (!notifResult.sent) {
      logger.logError('warn', `WhatsApp notification failed: ${notifResult.error ?? 'unknown'}`);
    } else {
      logger.logEvent('info', 'notification_sent', { phone: phoneNumber });
    }

    const fallbackResult: AgentResult = {
      lp_url: fallbackUrl,
      payment_active: false,
      doku_merchant_id: null,
      status: 'fallback',
    };

    logger.logResult(fallbackResult);
    return fallbackResult;
  }
}

// ─── Internal: Biver API Flow ────────────────────────────────────────────────

async function executeBiverFlow(
  client: ReturnType<typeof createBiverClient>,
  context: BusinessContext,
  slug: string,
  logger: AuditLogger,
): Promise<AgentResult> {
  // 1. Generate page via AI
  const prompt = buildPagePrompt(context);
  const pageGenOptions = {
    prompt,
    style: 'modern' as const,
    industry: context.target_audience ?? 'ecommerce',
    language: 'id' as const,
  };

  logger.logRequest('POST /v1/ai/pages', { ...pageGenOptions, prompt: prompt.slice(0, 200) });
  const pageResponse: BiverPageResponse = await client.generatePage(pageGenOptions);
  logger.logResponse(200, { success: pageResponse.success, pageId: pageResponse.data.id });

  const pageId = pageResponse.data.id;

  // 2. Create subdomain
  const subdomainParams = {
    subdomain: slug,
    title: context.business_name,
    description: context.product_description.slice(0, 160),
    pageId,
  };

  logger.logRequest('POST /v1/subdomains', subdomainParams);
  const subdomainResponse: SubdomainResponse = await client.createSubdomain(subdomainParams);
  logger.logResponse(200, { success: subdomainResponse.success, subdomain: subdomainResponse.data.subdomain });

  // 3. Create product (for payment integration)
  const productParams = {
    name: context.business_name,
    description: context.product_description,
    price: context.price,
    images: context.photo_url ? [context.photo_url] : undefined,
    isActive: true,
    pageId,
  };

  logger.logRequest('POST /v1/products', { ...productParams, images: productParams.images ? ['[photo]'] : undefined });
  let productResponse: ProductResponse;
  let paymentActive = false;
  let dokuMerchantId: string | null = null;

  try {
    productResponse = await client.createProduct(productParams);
    logger.logResponse(200, { success: productResponse.success, productId: productResponse.data.id });
    paymentActive = true;
    dokuMerchantId = productResponse.data.dokuMerchantId ?? null;
  } catch (productError: unknown) {
    // Payment failure is non-fatal — LP is still usable
    const msg = productError instanceof Error ? productError.message : 'Unknown product error';
    logger.logError('warn', `Product/payment creation failed: ${msg}`);
  }

  // 4. Deploy page
  logger.logRequest(`POST /v1/pages/${pageId}/deploy`, { pageId });
  const deployResponse: DeployResponse = await client.deployPage(pageId);
  logger.logResponse(200, { success: deployResponse.success, url: deployResponse.data.url });

  // 5. Verify URL format
  const lpUrl = deployResponse.data.url;
  const expectedPattern = /\.lp\.biver\.id/;
  if (!expectedPattern.test(lpUrl)) {
    logger.logError('warn', `Unexpected LP URL format: ${lpUrl}`);
  }

  // Determine status
  const status = paymentActive ? 'success' : 'partial';

  return {
    lp_url: `${slug}.lp.biver.id`,
    payment_active: paymentActive,
    doku_merchant_id: dokuMerchantId,
    status,
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function buildPagePrompt(context: BusinessContext): string {
  const parts = [
    `Buat landing page untuk bisnis "${context.business_name}".`,
    `Deskripsi produk: ${context.product_description}`,
    `Harga: Rp ${context.price.toLocaleString('id-ID')}`,
  ];

  if (context.target_audience) {
    parts.push(`Target audiens: ${context.target_audience}`);
  }

  parts.push(
    `Landing page harus memiliki: hero section, deskripsi produk, harga, dan tombol beli/pesan.`,
    `Bahasa: Indonesia.`,
  );

  return parts.join('\n');
}
