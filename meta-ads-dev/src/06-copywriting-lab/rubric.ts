/**
 * Pure rubric scoring — internal heuristic to grade copy quality.
 * Score ranges 0..1 per dimension. Total weight sums to 1.0.
 */
export interface CopyDraft {
  headline?: string;
  primaryText?: string;
  description?: string;
  callToAction?: string;
}

export interface RubricScore {
  clarity: number;
  conciseness: number;
  callToAction: number;
  totalScore: number;
  issues: string[];
}

const HEADLINE_TARGET = 40;
const PRIMARY_TEXT_TARGET = 125;

export function scoreCopy(draft: CopyDraft): RubricScore {
  const issues: string[] = [];

  // Clarity: headline + primary text both present and non-trivial.
  let clarity = 0;
  if (draft.headline && draft.headline.trim().length >= 5) clarity += 0.5;
  else issues.push("headline_missing_or_too_short");
  if (draft.primaryText && draft.primaryText.trim().length >= 20) clarity += 0.5;
  else issues.push("primary_text_missing_or_too_short");

  // Conciseness: penalize overshoot beyond Meta's recommended lengths.
  const headlineLen = draft.headline?.length ?? 0;
  const primaryLen = draft.primaryText?.length ?? 0;
  const headlineRatio =
    headlineLen <= HEADLINE_TARGET ? 1 : Math.max(0, 1 - (headlineLen - HEADLINE_TARGET) / HEADLINE_TARGET);
  const primaryRatio =
    primaryLen <= PRIMARY_TEXT_TARGET
      ? 1
      : Math.max(0, 1 - (primaryLen - PRIMARY_TEXT_TARGET) / PRIMARY_TEXT_TARGET);
  const conciseness = (headlineRatio + primaryRatio) / 2;
  if (headlineLen > HEADLINE_TARGET) issues.push(`headline_too_long_${headlineLen}_chars`);
  if (primaryLen > PRIMARY_TEXT_TARGET) issues.push(`primary_text_too_long_${primaryLen}_chars`);

  // CTA presence and verb-leading.
  const cta = draft.callToAction?.trim() ?? "";
  let callToAction = 0;
  if (cta.length > 0) {
    callToAction = 0.5;
    if (/^(beli|coba|daftar|ambil|klaim|lihat|hubungi|chat|order)/i.test(cta)) callToAction = 1;
    else issues.push("cta_not_verb_leading");
  } else {
    issues.push("cta_missing");
  }

  const totalScore = Number((clarity * 0.4 + conciseness * 0.3 + callToAction * 0.3).toFixed(3));
  return {
    clarity: Number(clarity.toFixed(3)),
    conciseness: Number(conciseness.toFixed(3)),
    callToAction: Number(callToAction.toFixed(3)),
    totalScore,
    issues,
  };
}

/**
 * Generate copy variants from a brief using a deterministic template engine.
 * No LLM call — keeps the system local-only and predictable. Operators can
 * later plug in a remote generator in a separate module.
 */
export interface BriefInput {
  productName: string;
  audience: string;
  valueProps: string[];
  tone?: "conversational" | "professional" | "urgent";
  locale?: "id" | "en";
}

const TEMPLATES: Record<NonNullable<BriefInput["tone"]>, ((b: BriefInput) => CopyDraft)[]> = {
  conversational: [
    (b) => ({
      headline: `${b.productName} buat ${b.audience}`,
      primaryText: `${b.valueProps[0] ?? "Solusi praktis"}, jelas, dan langsung kerasa manfaatnya. ${b.valueProps[1] ?? ""}`.trim(),
      description: b.valueProps[2] ?? `Cocok untuk ${b.audience}.`,
      callToAction: "Coba sekarang",
    }),
    (b) => ({
      headline: `Sudah saatnya ${b.audience} pakai ${b.productName}`,
      primaryText: `${b.productName} bantu kamu ${b.valueProps[0] ?? "lebih efisien"}. Praktis, cepat, hasil kelihatan.`,
      description: `Untuk ${b.audience} yang ingin progress nyata.`,
      callToAction: "Daftar gratis",
    }),
  ],
  professional: [
    (b) => ({
      headline: `${b.productName} untuk Tim ${b.audience}`,
      primaryText: `${b.valueProps[0] ?? "Tingkatkan produktivitas"} dengan pendekatan terstruktur. ${b.valueProps[1] ?? ""}`.trim(),
      description: b.valueProps[2] ?? "Disusun oleh praktisi industri.",
      callToAction: "Lihat detail",
    }),
  ],
  urgent: [
    (b) => ({
      headline: `Promo Terbatas: ${b.productName}`,
      primaryText: `Hari ini saja — ${b.valueProps[0] ?? "harga spesial"} untuk ${b.audience}. Jangan sampai kehabisan.`,
      description: b.valueProps[1] ?? "Stok terbatas.",
      callToAction: "Beli sekarang",
    }),
  ],
};

export function generateVariants(brief: BriefInput, count = 3): CopyDraft[] {
  const tone = brief.tone ?? "conversational";
  const templates = TEMPLATES[tone];
  const drafts: CopyDraft[] = [];
  for (let i = 0; i < count; i++) {
    const t = templates[i % templates.length]!;
    drafts.push(t(brief));
  }
  return drafts;
}
