const QUALITY_TAGS =
  "highly detailed, sharp focus, professional composition, cinematic lighting, vibrant colors, 8k quality";

/** Free offline fallback when Grok/Gemini are unavailable. */
export function enhancePromptLocally(prompt: string): string {
  const trimmed = prompt.trim();
  if (!trimmed) return prompt;

  const lower = trimmed.toLowerCase();
  const hasQuality =
    lower.includes("detailed") ||
    lower.includes("8k") ||
    lower.includes("cinematic") ||
    lower.includes("professional");

  if (trimmed.length > 140 && hasQuality) {
    return trimmed;
  }

  if (trimmed.length > 100) {
    return `${trimmed}, ${QUALITY_TAGS}`;
  }

  const startsWithArticle = /^(a|an|the)\s/i.test(trimmed);
  const subject = startsWithArticle ? trimmed : `a ${trimmed}`;

  return `A stunning, ${subject}, ${QUALITY_TAGS}, dramatic atmosphere, masterpiece quality`;
}
