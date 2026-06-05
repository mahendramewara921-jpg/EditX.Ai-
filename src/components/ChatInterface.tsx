"use client";

import { FormEvent, useState } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
};

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const prompt = input.trim();
    if (!prompt) return;

    setError(null);
    setMessages((current) => [...current, { role: "user", text: prompt }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Chat request failed.");
      }

      setMessages((current) => [...current, { role: "assistant", text: data.reply }]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      console.error("Chat client error:", message, err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-4 py-10">
      <div className="rounded-3xl border border-zinc-800 bg-zinc-950/80 p-6 shadow-xl">
        <h1 className="text-3xl font-bold text-white mb-2">EditX.AI Support</h1>
        <p className="text-zinc-400 mb-1">
          Apna sawaal poochhiye - image kaise banayein, credits ke baare mein, ya koi bhi website-related problem.
        </p>
        <p className="text-zinc-500 text-sm mb-6">
          Email bhi kar sakte hain: <a href="mailto:aieditx53@gmail.com" className="text-blue-400 hover:text-blue-300 underline">aieditx53@gmail.com</a>
        </p>

        <div className="space-y-4 mb-6 max-h-[500px] overflow-y-auto">
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-2xl p-4 whitespace-pre-wrap ${
                message.role === "user"
                  ? "bg-slate-900 text-white self-end"
                  : "bg-zinc-800 text-zinc-100 self-start"
              }`}
            >
              <div className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                {message.role === "user" ? "Aap" : "EditX.AI Support"}
              </div>
              <div>{message.text}</div>
            </div>
          ))}
          {loading && (
            <div className="rounded-2xl p-4 bg-zinc-800 text-zinc-400">
              EditX.AI Support soch raha hai...
            </div>
          )}
          {messages.length === 0 && !loading && (
            <div className="text-center py-8 text-zinc-600">
              <p className="text-4xl mb-4">🤖</p>
              <p className="text-lg font-medium text-zinc-400">Main EditX.AI Support Assistant hoon!</p>
              <p className="text-sm mt-2">Mujhse kuch bhi poochhiye jaise:</p>
              <div className="flex flex-wrap justify-center gap-2 mt-4">
                <span className="bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full text-sm">Image kaise banayein?</span>
                <span className="bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full text-sm">Credits kaise mile?</span>
                <span className="bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full text-sm">Kaunse styles hain?</span>
                <span className="bg-zinc-800 text-zinc-300 px-3 py-1.5 rounded-full text-sm">Error aa raha hai</span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 text-sm text-red-200">
            {error}. Email karein: <a href="mailto:aieditx53@gmail.com" className="underline">aieditx53@gmail.com</a>
          </div>
        )}

        <form onSubmit={sendMessage} className="flex flex-col gap-4 sm:flex-row">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Apna sawaal yahan likhein..."
            className="min-w-0 flex-1 rounded-2xl border border-zinc-800 bg-black/80 px-4 py-3 text-white outline-none focus:border-white focus:ring-2 focus:ring-white/10"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Soch raha hai..." : "Bhejein"}
          </button>
        </form>
      </div>
    </section>
  );
}