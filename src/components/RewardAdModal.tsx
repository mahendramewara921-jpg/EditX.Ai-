"use client";

import { useEffect, useState } from "react";
import AdSlot from "./AdSlot";

type Props = {
  userId?: string;
  onComplete: (wallet: number) => void;
  onClose: () => void;
  dailyExhausted?: boolean;
};

const AD_SECONDS = 5;

export default function RewardAdModal({ userId, onComplete, onClose, dailyExhausted }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(AD_SECONDS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (dailyExhausted) return;
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, dailyExhausted]);

  const handleClaim = async () => {
    if (secondsLeft > 0 || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/credits/watch-ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not add credits.");
        return;
      }
      onComplete(data.wallet ?? data.credits ?? 5);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-[60] px-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-6 max-w-md w-full shadow-2xl">
        {dailyExhausted ? (
          <>
            <div className="text-5xl text-center mb-4">🌙</div>
            <h2 className="text-xl font-bold text-center">Daily limit reached</h2>
            <p className="text-zinc-400 text-sm text-center mt-2 mb-6">
              Aaj ke 30 images use ho chuke. Kal naye 30 credits milenge!
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-white text-black rounded-xl py-3 font-bold"
            >
              OK
            </button>
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold text-center mb-1">Watch ad for +5 credits</h2>
            <p className="text-zinc-500 text-xs text-center mb-4">Max 30 images per day</p>

            <div className="rounded-2xl bg-black border border-zinc-800 mb-4 relative overflow-hidden min-h-[220px]">
              <AdSlot
                snippetFile="adsterra-reward.html"
                placeholder="Adsterra ad (reward popup)"
                minHeight={200}
                className="rounded-2xl"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                <p className="text-4xl font-bold text-white drop-shadow-lg bg-black/50 px-4 py-2 rounded-xl">
                  {secondsLeft > 0 ? `${secondsLeft}s` : loading ? "…" : "✓"}
                </p>
                {secondsLeft > 0 && (
                  <p className="text-zinc-300 text-xs mt-2 bg-black/60 px-2 py-1 rounded">
                    Ad dekho, phir credits milenge
                  </p>
                )}
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-sm mb-3 text-center">{error}</p>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                disabled={secondsLeft > 0 || loading}
                onClick={handleClaim}
                className="flex-1 bg-white text-black rounded-xl py-3 font-bold disabled:opacity-40"
              >
                {loading ? "Adding credits…" : secondsLeft > 0 ? `Wait ${secondsLeft}s` : "Get 5 credits"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 border border-zinc-700 rounded-xl text-zinc-400 text-sm"
              >
                Close
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
