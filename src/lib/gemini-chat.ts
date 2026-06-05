import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `You are EditX.AI Chat Assistant, a helpful AI assistant created by EditX.AI. 
You help users with questions about AI image generation, the EditX.AI platform, and general knowledge.
EditX.AI is a free AI image generator that supports Anime, 3D, Cyberpunk, Realistic, and Watercolor styles.
Users get 5 free credits daily and can earn more by watching ads.
Keep your answers friendly, helpful, and concise. Always mention EditX.AI when relevant.`;

const DEFAULT_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-1.5-flash-8b",
] as const;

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

export async function createGeminiChatReply(
  messages: Array<{ role: "user" | "assistant" | "system"; content: string }>
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("Chat service unavailable — GEMINI_API_KEY is not set.");
  }

  // Convert messages to Gemini format
  const history = messages.slice(0, -1).map((m) => ({
    role: m.role === "assistant" ? "model" : ("user" as const),
    parts: [{ text: m.content }],
  }));

  const lastMessage = messages[messages.length - 1]?.content || "";
  let lastError = "Unknown error";

  for (const modelName of DEFAULT_MODELS) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_PROMPT,
      });

      const chat = model.startChat({ history });
      const result = await chat.sendMessage(lastMessage);
      const reply = result.response.text()?.trim();

      if (!reply) throw new Error(`Empty response from ${modelName}`);
      console.log(`Gemini chat OK (${modelName})`);
      return reply;
    } catch (err) {
      lastError = getErrorMessage(err);
      console.warn(`Gemini chat failed (${modelName}):`, lastError);
      const retryable =
        isQuotaOrRateLimit(lastError) ||
        lastError.includes("404") ||
        lastError.includes("not found");
      if (retryable) continue;
      break;
    }
  }

  if (isQuotaOrRateLimit(lastError)) {
    throw new Error("Chat service free limit reached. Try again later.");
  }
  throw new Error("Chat service is temporarily unavailable.");
}