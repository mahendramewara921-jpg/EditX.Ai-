"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

const AD_SECONDS: number = 120;

function adsterraIframeHtml() {
  // Read Adsterra reward zone key from env. The page is intentionally
  // minimal so it loads instantly on mobile networks.
  const rewardKey = process.env.NEXT_PUBLIC_ADSTERRA_REWARD_KEY?.trim();
  const host = process.env.NEXT_PUBLIC_ADSTERRA_INVOKE_HOST?.trim() || "www.highperformanceformat.com";

  if (!rewardKey) {
    // Placeholder shown while we are still wiring the real zone. The
    // page is still a real, watchable ad slot — the visitor just sees
    // a branded splash with the same 2-minute timer policy.
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>
      html,body{margin:0;padding:0;height:100%;background:#0a0a0a;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
      .wrap{padding:32px;max-width:480px}
      h1{font-size:24px;margin:0 0 8px}
      p{color:#9ca3af;font-size:14px;line-height:1.5;margin:0}
    </style></head><body><div class="wrap">
      <h1>🎬 Sponsored ad</h1>
      <p>Yahan Adsterra ka reward ad chalega. Zone ID set karne ke baad yahan real ad render hoga. Aapka 2-minute wait policy waisa hi rahega.</p>
    </div></body></html>`;
  }

  const atOptions = JSON.stringify({
    key: rewardKey,
    format: "iframe",
    height: 480,
    width: "100%",
    params: {},
  });

  // Bridge script: tell the parent window via postMessage that the
  // ad finished, in case Adsterra does not auto-fire the event.
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>
    html,body{margin:0;padding:0;height:100%;background:#000;display:flex;align-items:center;justify-content:center}
    iframe{border:0;width:100%;height:100%;max-height:480px}
  </style></head><body>
  <script>atOptions=${atOptions};</script>
  <script src="https://${host}/${rewardKey}/invoke.js"></script>
  <script>
    (function(){
      function notifyComplete(durationMs){
        try {
          window.parent && window.parent.postMessage(Object.assign({type:'adsterraReward:complete',source:'adsterra'}, durationMs?{durationMs:durationMs}:{}), '*');
        } catch(e) {}
      }
      ['reward:complete','reward:watched','reward:ended','reward:grant','reward-grant','reward:finish','rewardGranted','ad-complete','ad:complete'].forEach(function(evt){
        window.addEventListener(evt, function(){ notifyComplete(); }, false);
      });
    })();
  </script>
  </body></html>`;
}

function WatchAdClientInner() {
  const params = useSearchParams();
  const userId = params.get("userId") ?? undefined;
  const returnTo = params.get("returnTo") ?? "/";

  const [secondsLeft, setSecondsLeft] = useState(AD_SECONDS);
  const [adId, setAdId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(true);
  const startedRef = useRef(false);

  // Start the server-side 2-min ad session.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    let cancelled = false;
    const hardTimeout = setTimeout(() => {
      if (cancelled) return;
      setStarting(false);
    }, 6000);
    (async () => {
      try {
        const res = await fetch("/api/credits/start-ad", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error ?? "Ad session start nahi ho paya.");
          setStarting(false);
          return;
        }
        setAdId(data.adId);
        const remaining = Math.max(0, data.remainingMs ?? AD_SECONDS * 1000);
        setSecondsLeft(Math.ceil(remaining / 1000));
        setStarting(false);
      } catch {
        if (!cancelled) {
          setError("Network error. Refresh karke try karo.");
          setStarting(false);
        }
      } finally {
        clearTimeout(hardTimeout);
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(hardTimeout);
    };
  }, [userId]);

  // Local 1Hz countdown.
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);

  // Listen for Adsterra completion event so we can finish early.
  useEffect(() => {
    function onMessage(ev: MessageEvent) {
      const data = ev.data;
      if (!data || typeof data !== "object") return;
      const type = (data as { type?: string }).type;
      if (type === "adsterraReward:complete" || type === "reward:complete") {
        const dur = (data as { durationMs?: number }).durationMs;
        if (typeof dur === "number" && dur >= 5_000) {
          setSecondsLeft(0);
        }
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeLabel = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  const progress = Math.max(0, Math.min(100, ((AD_SECONDS - secondsLeft) / AD_SECONDS) * 100));
  const canClose = secondsLeft <= 0;

  const handleClose = useCallback(() => {
    // Mark this ad as complete locally so the parent page can claim
    // the credits. We do this via localStorage so the parent tab can
    // pick it up when it regains focus.
    try {
      const key = `editx_ad_completed_${adId ?? "default"}`;
      const payload = JSON.stringify({ adId, completedAt: Date.now(), userId });
      localStorage.setItem(key, payload);
      // Also set a global "ad completed" flag.
      localStorage.setItem("editx_ad_completed", payload);
    } catch {}
    // Try to close the tab. Most browsers only allow this if the
    // tab was opened via window.open, which it should be.
    try {
      window.close();
    } catch {}
    // If close fails, redirect to the returnTo URL.
    setTimeout(() => {
      window.location.href = returnTo;
    }, 200);
  }, [adId, returnTo, userId]);

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-start p-4 sm:p-6">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-3">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">EditX.AI · reward ad</p>
          <h1 className="text-xl sm:text-2xl font-bold mt-1">Watch the full ad to earn +5 credits</h1>
        </div>

        <div className="rounded-2xl border border-zinc-800 overflow-hidden bg-black relative">
          <iframe
            title="sponsored ad"
            srcDoc={adsterraIframeHtml()}
            className="w-full h-[420px] sm:h-[480px] block"
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
          <div className="absolute top-2 right-2 z-10">
            <span
              className={`text-xs font-bold text-white px-2 py-1 rounded-lg tabular-nums ${
                canClose ? "bg-emerald-600 animate-pulse" : "bg-black/70 border border-zinc-700"
              }`}
            >
              {starting
                ? "Preparing ad…"
                : secondsLeft > 0
                ? timeLabel
                : "✓ Ad complete"}
            </span>
          </div>
        </div>

        <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden mt-3">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${
              canClose ? "bg-emerald-500" : "bg-amber-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {error && (
          <p className="text-red-400 text-sm mt-3 text-center">{error}</p>
        )}

        <div className="mt-5 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={!canClose}
            onClick={handleClose}
            className={`flex-1 rounded-xl py-4 font-bold text-base touch-manipulation transition ${
              canClose
                ? "bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-pulse"
                : "bg-zinc-700 text-zinc-400"
            }`}
          >
            {canClose
              ? "🎉 Close ad → claim +5 credits"
              : starting
              ? "Preparing ad…"
              : `⏱ Ad khatm hone ka wait… ${timeLabel}`}
          </button>
        </div>

        <p className="text-zinc-600 text-[11px] text-center mt-3">
          2-minute policy enforced. Ad complete hone ke baad button enable hoga.
        </p>
      </div>
    </main>
  );
}

export default function WatchAdClient() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-black text-white flex items-center justify-center">
          <p className="text-zinc-400">Loading ad…</p>
        </main>
      }
    >
      <WatchAdClientInner />
    </Suspense>
  );
}
