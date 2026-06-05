"use client";

import { useState, useEffect, useCallback } from "react";
import AuthModal from "./AuthModal";
import ExitCommentModal from "./ExitCommentModal";
import ExitIntentHandler from "./ExitIntentHandler";
import dynamic from "next/dynamic";

const MemeEditor = dynamic(() => import("./MemeEditor"), {
  ssr: false,
  loading: () => (
    <p className="text-zinc-500 text-sm text-center py-8">Loading meme editor…</p>
  ),
});
import RewardAdModal from "./RewardAdModal";
import { PROMPT_TEMPLATES } from "@/data/promptTemplates";
import type { CreditStatus } from "@/lib/credits";

const MEME_PRESETS = [
  { top: "NOBODY:", bottom: "Me doing absolutely nothing" },
  { top: "When the AI", bottom: "Actually works first try" },
  { top: "My wallet", bottom: "After buying more credits" },
  { top: "Monday morning", bottom: "Every single week" },
];

const ratios = [
  { label: "Square", value: "1:1", icon: "⬛" },
  { label: "Landscape", value: "16:9", icon: "▬" },
  { label: "Reels", value: "9:16", icon: "▮" },
];

const styles = ["Anime", "3D", "Cyberpunk", "Realistic", "Watercolor"];

export default function GeneratorForm() {
  const [prompt, setPrompt] = useState("");
  const [style, setStyle] = useState("Realistic");
  const [ratio, setRatio] = useState("1:1");
  const [loading, setLoading] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [creditStatus, setCreditStatus] = useState<CreditStatus | null>(null);
  const [showRewardAd, setShowRewardAd] = useState(false);
  const [signupToast, setSignupToast] = useState("");
  const [error, setError] = useState("");
  const [enhanceNotice, setEnhanceNotice] = useState("");
  const [memeMode, setMemeMode] = useState(false);
  const [memeTopText, setMemeTopText] = useState("");
  const [memeBottomText, setMemeBottomText] = useState("");
  const [memeImageUrl, setMemeImageUrl] = useState("");
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const refreshCredits = useCallback(async () => {
    const q = user?.id ? `?userId=${encodeURIComponent(user.id)}` : "";
    try {
      const r = await fetch(`/api/check-credits${q}`);
      const d = await r.json();
      setCreditStatus({
        wallet: d.wallet ?? d.credits ?? 5,
        dailyUsed: d.dailyUsed ?? 0,
        dailyLimit: d.dailyLimit ?? 30,
        batchSize: d.batchSize ?? 5,
        canWatchAd: !!d.canWatchAd,
        dailyExhausted: !!d.dailyExhausted,
      });
    } catch {
      setCreditStatus(null);
    }
  }, [user?.id]);

  useEffect(() => {
    refreshCredits();
  }, [refreshCredits]);

  useEffect(() => {
    if (!memeMode || !imageUrl || (!memeTopText.trim() && !memeBottomText.trim())) {
      setMemeImageUrl("");
    }
  }, [memeMode, imageUrl, memeTopText, memeBottomText]);

  const hasMemeText = memeTopText.trim() || memeBottomText.trim();

  const handleEnhance = async () => {
    if (!prompt.trim() || enhancing) return;
    setEnhancing(true);
    try {
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (res.ok && data.enhanced) {
        setPrompt(data.enhanced);
        setError("");
        setEnhanceNotice(typeof data.notice === "string" ? data.notice : "");
      } else if (data.error) {
        setEnhanceNotice("");
        setError(data.error);
      } else {
        setError("Prompt enhancement failed. Please try again.");
      }
    } catch (err) {
      console.error("Enhance error:", err);
      setError("Prompt enhancement failed. Please try again.");
    }
    setEnhancing(false);
  };

  const openCreditsGate = () => {
    if (creditStatus?.dailyExhausted) {
      setShowRewardAd(true);
      return;
    }
    if (creditStatus?.canWatchAd || (creditStatus?.wallet ?? 0) <= 0) {
      setShowRewardAd(true);
    }
  };

  const wallet = creditStatus?.wallet ?? 5;

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    if (wallet <= 0) {
      openCreditsGate();
      return;
    }
    setLoading(true);
    setError("");
    setImageUrl("");
    setMemeImageUrl("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, ratio, userId: user?.id }),
      });
      const data = await res.json();
      if (data.error === "credits_exhausted") {
        await refreshCredits();
        openCreditsGate();
      } else if (data.imageUrl) {
        setImageUrl(data.imageUrl);
        await refreshCredits();
      } else {
        setError(data.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = async () => {
    const url = memeMode && memeImageUrl ? memeImageUrl : imageUrl;
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `editx-ai-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, "_blank");
    }
  };

  return (
    <div className="grid gap-6">

      {/* Auth Bar */}
      <div className="flex justify-between items-center bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-3">
        {user ? (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-bold text-sm">
              {user.name[0].toUpperCase()}
            </div>
            <div>
              <p className="text-white text-sm font-medium">{user.name}</p>
              <p className="text-zinc-500 text-xs">{user.email}</p>
            </div>
          </div>
        ) : (
          <p className="text-zinc-500 text-sm">Sign in to save your history</p>
        )}
        {user ? (
          <button
            onClick={() => setShowExitModal(true)}
            className="text-sm border border-zinc-700 px-4 py-1.5 rounded-xl text-zinc-400 hover:border-red-700 hover:text-red-400 transition"
          >
            Logout
          </button>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="text-sm bg-white text-black px-4 py-1.5 rounded-xl font-semibold hover:bg-zinc-200 transition"
          >
            Login / Sign Up
          </button>
        )}
      </div>

      {/* Credit Counter */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span
          className={`text-sm px-4 py-2 rounded-full border ${
            wallet > 0 ? "text-zinc-400 bg-zinc-900 border-zinc-700" : "text-red-400 bg-red-950 border-red-800"
          }`}
        >
          {wallet} credits ready · {creditStatus?.dailyUsed ?? 0}/{creditStatus?.dailyLimit ?? 30} used today
        </span>
        {creditStatus?.canWatchAd && (
          <button
            type="button"
            onClick={() => setShowRewardAd(true)}
            className="text-xs px-3 py-2 rounded-full bg-amber-950 border border-amber-700 text-amber-300 hover:border-amber-500 transition"
          >
            📺 Watch ad for +5
          </button>
        )}
      </div>
      {signupToast && (
        <p className="text-emerald-400 text-sm text-center bg-emerald-950/50 border border-emerald-800 rounded-xl px-4 py-2">
          {signupToast}
        </p>
      )}

      {/* Main Form */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl grid gap-6">

        {/* Prompt */}
        <div>
          <label className="text-zinc-400 text-sm font-medium mb-2 block">📝 Describe Your Image</label>
          <textarea
            placeholder="e.g. A futuristic city at night with neon lights..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full bg-black border border-zinc-700 rounded-2xl p-4 min-h-[130px] outline-none resize-none text-white placeholder:text-zinc-600 focus:border-zinc-500 transition"
          />
          <button
            type="button"
            disabled={enhancing || !prompt.trim()}
            onClick={handleEnhance}
            className="mt-3 text-sm px-5 py-2.5 min-h-[44px] rounded-xl border border-zinc-600 text-zinc-300 hover:border-white hover:text-white transition disabled:opacity-40 touch-manipulation"
          >
            {enhancing ? "Enhancing..." : "✨ Enhance Prompt"}
          </button>
        </div>

        {/* Prompt Templates */}
        <div>
          <label className="text-zinc-400 text-sm font-medium mb-3 block">⚡ Quick Ideas</label>
          <div className="flex flex-wrap gap-2">
            {PROMPT_TEMPLATES.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() => {
                  setPrompt(t.prompt);
                  setStyle(t.style);
                  if (t.ratio) setRatio(t.ratio);
                  setError("");
                }}
                className="text-xs px-3 py-2.5 min-h-[44px] rounded-xl border border-zinc-700 text-zinc-300 hover:border-white hover:text-white transition touch-manipulation active:scale-95"
              >
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Aspect Ratio */}
        <div>
          <label className="text-zinc-400 text-sm font-medium mb-3 block">📐 Aspect Ratio</label>
          <div className="flex flex-wrap gap-3">
            {ratios.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setRatio(item.value)}
                className={`px-5 py-2.5 min-h-[44px] rounded-xl border text-sm transition touch-manipulation active:scale-95 ${
                  ratio === item.value
                    ? "bg-white text-black border-white font-semibold"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {item.icon} {item.label} <span className="opacity-50 text-xs">({item.value})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Style */}
        <div>
          <label className="text-zinc-400 text-sm font-medium mb-3 block">🎨 Art Style</label>
          <div className="flex flex-wrap gap-3">
            {styles.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setStyle(item)}
                className={`px-5 py-2.5 min-h-[44px] rounded-xl border text-sm transition touch-manipulation active:scale-95 ${
                  style === item
                    ? "bg-white text-black border-white font-semibold"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Meme Mode */}
        <div>
          <label className="text-zinc-400 text-sm font-medium mb-3 block">😂 Meme Generator Mode</label>
          <div
            onClick={() => setMemeMode(!memeMode)}
            className={`cursor-pointer rounded-2xl border-2 transition-all p-5 ${
              memeMode ? "border-white bg-white/5" : "border-zinc-700 bg-black hover:border-zinc-500"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`text-4xl transition-transform ${memeMode ? "scale-125" : ""}`}>😂</div>
                <div>
                  <p className={`font-bold text-base ${memeMode ? "text-white" : "text-zinc-300"}`}>Meme Generator</p>
                  <p className="text-zinc-500 text-xs mt-0.5">Top + bottom text · any color · drag, rotate & download</p>
                </div>
              </div>
              <div className={`w-14 h-7 rounded-full transition-colors relative flex-shrink-0 ${memeMode ? "bg-white" : "bg-zinc-700"}`}>
                <span className={`absolute top-1 w-5 h-5 rounded-full bg-black transition-all ${memeMode ? "left-8" : "left-1"}`} />
              </div>
            </div>
            {memeMode && (
              <div className="mt-5 grid gap-3" onClick={(e) => e.stopPropagation()}>
                <div className="h-px bg-zinc-700" />
                <input
                  type="text"
                  placeholder="Top text — e.g. NOBODY:"
                  value={memeTopText}
                  onChange={(e) => setMemeTopText(e.target.value)}
                  className="bg-black border border-zinc-700 rounded-xl px-4 py-3 outline-none text-white placeholder:text-zinc-600 focus:border-sky-500/50 transition w-full text-sm"
                />
                <input
                  type="text"
                  placeholder="Bottom text — e.g. Me: *does the thing*"
                  value={memeBottomText}
                  onChange={(e) => setMemeBottomText(e.target.value)}
                  className="bg-black border border-zinc-700 rounded-xl px-4 py-3 outline-none text-white placeholder:text-zinc-600 focus:border-amber-500/50 transition w-full text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  {MEME_PRESETS.map((p) => (
                    <button
                      key={p.top}
                      type="button"
                      onClick={() => {
                        setMemeTopText(p.top);
                        setMemeBottomText(p.bottom);
                      }}
                      className="text-xs px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-400 hover:border-zinc-400 hover:text-white transition"
                    >
                      {p.top.slice(0, 12)}…
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {enhanceNotice && (
          <p className="text-amber-300 text-sm bg-amber-950/50 border border-amber-800 rounded-xl px-4 py-3">
            ℹ {enhanceNotice}
          </p>
        )}
        {error && <p className="text-red-400 text-sm bg-red-950 border border-red-800 rounded-xl px-4 py-3">⚠ {error}</p>}

        {/* Generate Button */}
        <button
          type="button"
          disabled={loading || !prompt.trim()}
          onClick={handleGenerate}
          className="w-full bg-white text-black rounded-2xl py-4 min-h-[52px] font-bold text-lg disabled:opacity-40 hover:bg-zinc-100 transition active:scale-95 touch-manipulation"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin inline-block">⏳</span> Generating...
            </span>
          ) : "✨ Generate Image"}
        </button>

      </div>

      {/* Image Preview */}
      {(loading || imageUrl) && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col items-center gap-4 min-h-[300px] justify-center">
          {loading ? (
            <div className="text-center">
              <div className="text-5xl animate-pulse mb-4">🎨</div>
              <p className="text-zinc-400 font-medium">Creating your image...</p>
              <p className="text-zinc-600 text-sm mt-2">This may take 15–30 seconds</p>
            </div>
          ) : memeMode && hasMemeText ? (
            <>
              <MemeEditor
                imageUrl={imageUrl}
                topText={memeTopText}
                bottomText={memeBottomText}
                onRendered={setMemeImageUrl}
              />
              <button
                onClick={downloadImage}
                disabled={!memeImageUrl}
                className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-zinc-100 transition active:scale-95 disabled:opacity-40"
              >
                📥 Download Meme
              </button>
            </>
          ) : (
            <>
              <img
                src={imageUrl}
                alt="Generated by EditX.AI"
                className="rounded-2xl max-w-full shadow-2xl"
                loading="lazy"
                decoding="async"
              />
              <button
                onClick={downloadImage}
                className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-zinc-100 transition active:scale-95"
              >
                📥 Download Image
              </button>
            </>
          )}
        </div>
      )}

      {showAuthModal && (
        <AuthModal
          onSuccess={async (u, meta) => {
            setUser(u);
            setShowAuthModal(false);
            if (meta?.isSignup && u.id) {
              const res = await fetch("/api/credits/signup-bonus", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: u.id }),
              });
              const data = await res.json();
              if (res.ok) setSignupToast("🎉 Signup bonus: +5 credits added (one time)!");
              else if (!data.alreadyClaimed) setSignupToast("");
            }
            await refreshCredits();
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      <ExitIntentHandler user={user} />

      {showExitModal && user && (
        <ExitCommentModal
          userName={user.name}
          userId={user.id}
          onDone={async () => {
            await fetch("/api/auth/logout", { method: "POST" });
            setUser(null);
            setShowExitModal(false);
          }}
        />
      )}

      {showRewardAd && (
        <RewardAdModal
          userId={user?.id}
          dailyExhausted={creditStatus?.dailyExhausted}
          onComplete={async (newWallet) => {
            setShowRewardAd(false);
            await refreshCredits();
            setSignupToast(`✅ +5 credits added! You have ${newWallet} ready.`);
            setTimeout(() => setSignupToast(""), 4000);
          }}
          onClose={() => setShowRewardAd(false)}
        />
      )}

    </div>
  );
}
