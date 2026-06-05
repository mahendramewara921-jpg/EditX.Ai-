import { GoogleGenerativeAI } from "@google/generative-ai";

const ENHANCE_INSTRUCTION = `You improve prompts for AI image generation.
Rewrite the user's prompt to be more detailed, vivid, and specific for image models.
Keep the same subject and intent. Do not add quotes, labels, or explanation.
Return only the enhanced prompt text.`;

const DEFAULT_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-1.5-flash-8b",
] as const;

function modelsToTry(): string[] {
  const preferred = process.env.GEMINI_MODEL?.trim();
  if (preferred) {
    return [preferred, ...DEFAULT_MODELS.filter((m) => m !== preferred)];
  }
  return [...DEFAULT_MODELS];
}

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function isQuotaOrRateLimit(message: string): boolean {
  return (
    message.includes("429") ||
    message.includes("quota") ||
    message.includes("Quota exceeded") ||
    message.includes("RESOURCE_EXHAUSTED")
  );
}

/** Gemini-only enhance (optional fallback). */
export async function enhanceWithGemini(trimmed: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set.");
  }

  let lastError = "Unknown error";

  for (const modelName of modelsToTry()) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent({
        contents: [
          {
            role: "user",
            parts: [{ text: `${ENHANCE_INSTRUCTION}\n\nPrompt:\n${trimmed}` }],
          },
        ],
      });
      const enhanced = result.response.text()?.trim();
      if (!enhanced) throw new Error(`Empty response from ${modelName}`);
      console.log(`Gemini enhance OK (${modelName})`);
      return enhanced;
    } catch (err) {
      lastError = getErrorMessage(err);
      console.warn(`Gemini enhance failed (${modelName}):`, lastError);
      const retryable =
        isQuotaOrRateLimit(lastError) ||
        lastError.includes("404") ||
        lastError.includes("not found");
      if (retryable) continue;
      break;
    }
  }

  if (isQuotaOrRateLimit(lastError)) {
    throw new Error("Gemini free limit reached.");
  }
  throw new Error("Gemini prompt enhancement failed.");
}
