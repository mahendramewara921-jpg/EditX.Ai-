const ENHANCE_SYSTEM = `You improve prompts for AI image generation.
Rewrite the user's prompt to be more detailed, vivid, and specific for image models.
Keep the same subject and intent. Do not add quotes, labels, or explanation.
Return only the enhanced prompt text.`;

const GROK_MODELS = ["grok-4", "grok-3", "grok-3-mini", "grok-3-fast"] as const;

export class GrokEnhanceError extends Error {
  readonly code: "no_credits" | "auth" | "rate_limit" | "unknown";

  constructor(message: string, code: GrokEnhanceError["code"]) {
    super(message);
    this.name = "GrokEnhanceError";
    this.code = code;
  }
}

function getXaiApiKey(): string | undefined {
  return process.env.XAI_API_KEY?.trim() || process.env.GROK_API_KEY?.trim();
}

function modelsToTry(): string[] {
  const preferred = process.env.XAI_ENHANCE_MODEL?.trim();
  if (preferred) {
    return [preferred, ...GROK_MODELS.filter((m) => m !== preferred)];
  }
  return [...GROK_MODELS];
}

function classifyGrokFailure(status: number, body: string): GrokEnhanceError["code"] {
  const lower = body.toLowerCase();
  if (
    status === 403 &&
    (lower.includes("credit") || lower.includes("license") || lower.includes("permission"))
  ) {
    return "no_credits";
  }
  if (status === 401 || status === 403) return "auth";
  if (status === 429) return "rate_limit";
  return "unknown";
}

function grokErrorMessage(code: GrokEnhanceError["code"]): string {
  switch (code) {
    case "no_credits":
      return "xAI account par credits nahi hain. https://console.x.ai par credits add karo.";
    case "auth":
      return "xAI API key invalid hai. .env.local mein XAI_API_KEY check karo.";
    case "rate_limit":
      return "Grok rate limit. 1 minute baad try karo.";
    default:
      return "Grok prompt enhance fail ho gaya.";
  }
}

export async function enhancePromptWithGrok(prompt: string): Promise<string> {
  const trimmed = prompt.trim();
  if (!trimmed) return prompt;

  const apiKey = getXaiApiKey();
  if (!apiKey) {
    throw new GrokEnhanceError(
      "XAI_API_KEY or GROK_API_KEY is not set in .env.local",
      "auth"
    );
  }

  let lastCode: GrokEnhanceError["code"] = "unknown";
  let lastError = "Unknown error";

  for (const model of modelsToTry()) {
    try {
      const res = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens: 512,
          messages: [
            { role: "system", content: ENHANCE_SYSTEM },
            { role: "user", content: trimmed },
          ],
        }),
      });

      const text = await res.text();
      if (!res.ok) {
        lastCode = classifyGrokFailure(res.status, text);
        lastError = `${model}: ${res.status}`;
        console.warn("Grok enhance attempt failed:", lastError, text.slice(0, 120));
        if (lastCode === "no_credits") break;
        continue;
      }

      let data: unknown;
      try {
        data = JSON.parse(text);
      } catch {
        lastCode = "unknown";
        continue;
      }

      const enhanced =
        (data as { choices?: { message?: { content?: string } }[] })?.choices?.[0]?.message
          ?.content?.trim() ?? "";

      if (!enhanced) {
        lastCode = "unknown";
        continue;
      }

      console.log(`Grok enhance OK (${model})`);
      return enhanced;
    } catch (err) {
      if (err instanceof GrokEnhanceError) throw err;
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`Grok enhance error (${model}):`, lastError);
    }
  }

  throw new GrokEnhanceError(grokErrorMessage(lastCode), lastCode);
}
