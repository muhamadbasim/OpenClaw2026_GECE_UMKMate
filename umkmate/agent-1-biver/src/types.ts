/**
 * UMKMate Biver Agent — Type Definitions
 *
 * All interfaces for the agent's input, output, configuration,
 * and Biver API request/response models.
 */

// ─── Input ───────────────────────────────────────────────────────────────────

export interface BusinessContext {
  business_name: string;
  product_description: string;
  price: number;
  target_audience?: string;
  photo_url?: string;
  phone_number?: string;
}

// ─── Output ──────────────────────────────────────────────────────────────────

export type AgentStatus = 'success' | 'partial' | 'fallback';

export interface AgentResult {
  lp_url: string;
  payment_active: boolean;
  doku_merchant_id: string | null;
  status: AgentStatus;
}

// ─── Validation ──────────────────────────────────────────────────────────────

export interface ValidationSuccess<T> {
  success: true;
  data: T;
}

export interface ValidationFailure {
  success: false;
  errors: string[];
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

// ─── Configuration ───────────────────────────────────────────────────────────

export interface AgentConfig {
  biver: BiverClientConfig;
  notifier: NotifierConfig;
  logger: LoggerConfig;
  retry: RetryOptions;
}

export interface BiverClientConfig {
  apiKey: string;
  baseUrl: string;
  timeoutMs: number;
}

export interface NotifierConfig {
  whatsappApiUrl: string;
  whatsappApiToken: string;
  timeoutMs: number;
}

export interface LoggerConfig {
  logFilePath: string;
  level: 'debug' | 'info' | 'warn' | 'error';
}

export interface RetryOptions {
  maxRetries: number;
  delayMs: number;
  retryableStatuses: number[];
  retryOnTimeout: boolean;
}

// ─── Biver API Models ────────────────────────────────────────────────────────

export interface PageGenOptions {
  prompt: string;
  style: 'modern' | 'minimal' | 'bold' | 'elegant' | 'playful';
  industry: string;
  language: 'id';
}

export interface BiverSection {
  type: string;
  content: Record<string, unknown>;
}

export interface BiverPageResponse {
  success: boolean;
  data: {
    id: string;
    title: string;
    content: { sections: BiverSection[] };
    suggestedSlug: string;
  };
}

export interface SubdomainParams {
  subdomain: string;
  title: string;
  description: string;
  pageId: string;
}

export interface SubdomainResponse {
  success: boolean;
  data: {
    id: string;
    subdomain: string;
    status: 'draft' | 'published' | 'archived';
  };
}

export interface ProductParams {
  name: string;
  description: string;
  price: number;
  images?: string[];
  isActive: boolean;
  pageId: string;
}

export interface ProductResponse {
  success: boolean;
  data: {
    id: string;
    name: string;
    price: number;
    dokuMerchantId?: string;
  };
}

export interface DeployResponse {
  success: boolean;
  data: {
    url: string;
    deployedAt: number;
  };
}

export interface BiverErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ─── Notifier ────────────────────────────────────────────────────────────────

export interface NotificationResult {
  sent: boolean;
  error?: string;
}

// ─── Logger ──────────────────────────────────────────────────────────────────

export interface AuditLogEntry {
  correlation_id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'fatal';
  event: string;
  data: Record<string, unknown>;
}

// ─── Retry Handler ───────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly responseBody?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class TimeoutError extends Error {
  constructor(message: string = 'Request timed out') {
    super(message);
    this.name = 'TimeoutError';
  }
}

// ─── OpenClaw Skill ──────────────────────────────────────────────────────────

export interface OpenClawSkill {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (input: unknown) => Promise<AgentResult>;
}
