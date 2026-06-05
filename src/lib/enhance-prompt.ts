import { enhancePromptLocally } from "./enhance-local";

export type EnhanceSource = "local";

export type EnhanceResult = {
  text: string;
  source: EnhanceSource;
};

/** Image generate ke liye — sirf local enhance, koi API call nahi */
export async function enhancePrompt(prompt: string): Promise<string> {
  try {
    return enhancePromptLocally(prompt.trim());
  } catch {
    return prompt.trim();
  }
}

export async function enhancePromptStrict(prompt: string): Promise<string> {
  return enhancePromptLocally(prompt.trim());
}

export async function enhancePromptWithMeta(prompt: string): Promise<EnhanceResult> {
  const trimmed = prompt.trim();
  if (!trimmed) return { text: prompt, source: "local" };
  return { text: enhancePromptLocally(trimmed), source: "local" };
}