export async function createXaiChatReply(messages: Array<{ role: "user" | "assistant" | "system"; content: string }>) {
  const apiKey = process.env.XAI_API_KEY?.trim() || process.env.GROK_API_KEY?.trim();
  if (!apiKey) {
    console.error("Missing XAI_API_KEY or GROK_API_KEY in environment");
    throw new Error("Chat service unavailable");
  }

  const url = "https://api.x.ai/v1/chat/completions";
  const payload = {
    model: "grok-4",
    messages,
    temperature: 0.7,
    max_tokens: 512,
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  if (!res.ok) {
    console.error("xAI API request failed:", res.status, text);
    throw new Error("Chat service failed. Please try again later.");
  }

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (parseError) {
    console.error("Failed to parse xAI response:", parseError, text);
    throw new Error("Chat service returned invalid response.");
  }

  const reply =
    (data as any)?.choices?.[0]?.message?.content ||
    (data as any)?.output?.[0]?.content ||
    (data as any)?.results?.[0]?.message?.content ||
    null;

  if (!reply || typeof reply !== "string") {
    console.error("xAI returned no assistant content:", data);
    throw new Error("Chat response is empty.");
  }

  return reply.trim();
}
