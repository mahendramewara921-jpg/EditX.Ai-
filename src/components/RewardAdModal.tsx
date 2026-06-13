"use client";

import { useEffect, useState } from "react";

type Props = {
  userId?: string;
  onComplete: (wallet: number) => void;
  onClose: () => void;
  dailyExhausted?: boolean;
};

const AD_SECONDS = 120; // 2 minutes
export default function RewardAdModal({ userId, onComplete, onClose, dailyExhausted }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(AD_SECONDS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showClaimStep, setShowClaimStep] = useState(false);
  const [adSessionStarted, setAdSessionStarted] = useState(false);

  // Start ad session when modal opens
  useEffect(() => {
    if (dailyExhausted || adSessionStarted) return;
    
    const startAdSession = async () => {
      try {
        await fetch("/api/credits/start-ad", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        });
        setAdSessionStarted(true);
      } catch (err) {
        console.error("Failed to start ad session:", err);
      }
    };
    
    startAdSession();
  }, [userId, dailyExhausted, adSessionStarted]);

  useEffect(() => {
    if (dailyExhausted) return;
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, dailyExhausted]);

  // Load Adsterra ad script
  useEffect(() => {
    if (dailyExhausted) return;
    
    const container = document.getElementById('adsterra-banner-container');
    if (!container) return;
    
    // Clear previous ad
    container.innerHTML = '';
    
    // Create and inject ad script
    const atOptionsScript = document.createElement('script');
    atOptionsScript.textContent = `
      atOptions = {
        'key': '3cdfb3b1febaf8c8ec30ef09b6645c9d',
        'format': 'iframe',
        'height': 250,
        'width': 300,
        'params': {}
      };
    `;
    
    const invokeScript = document.createElement('script');
    invokeScript.src = 'https://www.highperformanceformat.com/3cdfb3b1febaf8c8ec30ef09b6645c9d/invoke.js';
    
    container.appendChild(atOptionsScript);
    container.appendChild(invokeScript);
    
    return () => {
      container.innerHTML = '';
    };
  }, [dailyExhausted]);

  const handleClaim = async () => {
    if (loading) return;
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

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeLabel = `${minutes}:${seconds.toString().padStart(2, "0")}`;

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
            {/* Timer Display - Top Center */}
            <div className="mb-4 text-center">
              <div className="inline-block bg-zinc-800 border-2 border-zinc-600 px-6 py-3 rounded-2xl">
                <div className="text-xs text-zinc-400 mb-1">Time Remaining</div>
                <div className="text-3xl font-bold tabular-nums text-white">
                  {secondsLeft > 0 ? timeLabel : "00:00"}
                </div>
              </div>
            </div>

            <h2 className="text-lg font-bold text-center mb-1">Watch ad for +5 credits</h2>
            <p className="text-zinc-500 text-xs text-center mb-4">Timer khatam hone par close button click karo</p>

            {/* Adsterra Ad */}
            <div className="rounded-2xl bg-black border border-zinc-800 mb-4 p-4 text-center min-h-[250px] flex flex-col items-center justify-center">
              <div className="text-zinc-600 text-xs mb-2">📢 Adsterra Advertisement</div>
              <div id="adsterra-banner-container"></div>
            </div>

            {error && (
              <p className="text-red-400 text-sm mb-3 text-center">{error}</p>
            )}

            <div className="flex flex-col gap-3">
              {!showClaimStep ? (
                <button
                  type="button"
                  disabled={secondsLeft > 0}
                  onClick={() => {
                    // Open smartlink in new window
                    window.open('https://www.effectivecpmnetwork.com/fnhqhb7u8?key=476abe677d2d0f839d45497caf0dcc98', '_blank');
                    setShowClaimStep(true);
                  }}
                  className={`w-full rounded-xl py-3 font-bold transition ${
                    secondsLeft <= 0
                      ? "bg-red-600 text-white hover:bg-red-700"
                      : "bg-zinc-700 text-zinc-400"
                  }`}
                >
                  {secondsLeft > 0 ? `Wait ${timeLabel}` : "Close Ad"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleClaim}
                  className="w-full bg-green-600 text-white rounded-xl py-3 font-bold hover:bg-green-700 transition animate-pulse"
                >
                  {loading ? "Adding credits..." : "GET 5 CREDITS"}
                </button>
              )}
              
              <button
                type="button"
                onClick={onClose}
                className="w-full border border-zinc-700 rounded-xl py-2 text-zinc-400 text-sm hover:border-zinc-500 transition"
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
