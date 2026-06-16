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

import CreditBar from "./CreditBar";
import { PROMPT_TEMPLATES } from "@/data/promptTemplates";
import type { CreditStatus } from "@/lib/credits";
import { stylizeImage } from "@/utils/stylizeImage";
import ImageActions from "./ImageActions";
import RewardAdModal from "./RewardAdModal";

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
  const [adReadyToClaim, setAdReadyToClaim] = useState(false);
  const [pendingAdId, setPendingAdId] = useState<string | null>(null);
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
  const [showRewardAd, setShowRewardAd] = useState(false);

  // Image upload / Convert mode
  const [mode, setMode] = useState<"create" | "convert">("create");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [convertPrompt, setConvertPrompt] = useState("");
  const [converting, setConverting] = useState(false);
  const [convertNotice, setConvertNotice] = useState("");

  const applyCreditResponse = useCallback((d: Record<string, unknown>) => {
    if (typeof d.wallet !== "number" && typeof d.credits !== "number") return;
    setCreditStatus({
      wallet: (d.wallet as number) ?? (d.credits as number) ?? 5,
      dailyUsed: (d.dailyUsed as number) ?? 0,
      dailyLimit: (d.dailyLimit as number) ?? 30,
      batchSize: (d.batchSize as number) ?? 5,
      canWatchAd: !!d.canWatchAd,
      dailyExhausted: !!d.dailyExhausted,
    });
  }, []);

  const refreshCredits = useCallback(async () => {
    const q = user?.id ? `?userId=${encodeURIComponent(user.id)}&` : "?";
    try {
      const r = await fetch(`/api/check-credits${q}t=${Date.now()}`, { cache: "no-store" });
      const d = await r.json();
      applyCreditResponse(d);
    } catch {
      setCreditStatus(null);
    }
  }, [user?.id, applyCreditResponse]);

  const bumpCreditsOptimistic = useCallback(() => {
    setCreditStatus((prev) => {
      if (!prev) return prev;
      const wallet = Math.max(0, prev.wallet - 1);
      const dailyUsed = Math.min(prev.dailyLimit, prev.dailyUsed + 1);
      return {
        ...prev,
        wallet,
        dailyUsed,
        dailyExhausted: dailyUsed >= prev.dailyLimit,
        canWatchAd: dailyUsed < prev.dailyLimit && wallet <= 0,
      };
    });
  }, []);

  useEffect(() => {
    refreshCredits();
  }, [refreshCredits]);

  useEffect(() => {
    if (!memeMode || !imageUrl || (!memeTopText.trim() && !memeBottomText.trim())) {
      setMemeImageUrl("");
    }
  }, [memeMode, imageUrl, memeTopText, memeBottomText]);

  const hasMemeText = memeTopText.trim() || memeBottomText.trim();

  // Ads system - sirf credits khatam hone pe
  useEffect(() => {
    const shouldShowAds = creditStatus && creditStatus.wallet <= 0 && !creditStatus.dailyExhausted;

    if (shouldShowAds && typeof window !== "undefined") {
      // Popunder - sirf first time jab credits khatam hon
      const popunderShown = sessionStorage.getItem('popunderShown');
      if (!popunderShown) {
        const script = document.createElement('script');
        script.src = 'https://pl29704343.effectivecpmnetwork.com/ba/7f/de/ba7fdeb451218ace8e3e8252444e33e4.js';
        script.async = true;
        document.body.appendChild(script);
        sessionStorage.setItem('popunderShown', 'true');
      }

      // Smartlink on page exit - sirf jab credits kam hon
      const handleBeforeUnload = () => {
        if (creditStatus.wallet <= 0) {
          window.open('https://www.effectivecpmnetwork.com/fnhqhb7u8?key=476abe677d2d0f839d45497caf0dcc98', '_blank');
        }
      };
      
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [creditStatus?.wallet, creditStatus?.dailyExhausted]);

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
    if ((creditStatus?.wallet ?? 0) <= 0) {
      setShowRewardAd(true);
    }
  };

  const wallet = creditStatus?.wallet ?? 5;
  const dailyRemaining = Math.max(
    0,
    (creditStatus?.dailyLimit ?? 30) - (creditStatus?.dailyUsed ?? 0),
  );

  const handleGenerate = async () => {
    if (!prompt.trim() || loading) return;
    if (dailyRemaining <= 0 || creditStatus?.dailyExhausted) {
      setShowRewardAd(true);
      return;
    }
    if (wallet <= 0) {
      openCreditsGate();
      return;
    }
    setLoading(true);
    setError("");
    setImageUrl("");
    setMemeImageUrl("");
    bumpCreditsOptimistic();
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, style, ratio, userId: user?.id }),
      });
      const data = await res.json();
      if (data.wallet != null || data.credits != null) applyCreditResponse(data);
      if (data.error === "credits_exhausted") {
        openCreditsGate();
      } else if (data.billingIssue) {
        await refreshCredits();
        setError(data.error || "Image service (HuggingFace) credits exhausted. Website owner needs to add billing at hf.co/settings/billing.");
      } else if (data.imageUrl) {
        setImageUrl(data.imageUrl);
      } else {
        await refreshCredits();
        setError(data.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      await refreshCredits();
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConvert = async () => {
    if (!uploadedImage || converting) return;
    if (dailyRemaining <= 0 || creditStatus?.dailyExhausted) {
      setShowRewardAd(true);
      return;
    }
    if (wallet <= 0) {
      openCreditsGate();
      return;
    }
    setConverting(true);
    setError("");
    setConvertNotice("");
    setImageUrl("");
    bumpCreditsOptimistic();
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: uploadedImage,
          style,
          prompt: convertPrompt.trim() || undefined,
          userId: user?.id,
        }),
      });
      const data = await res.json();

      if (data.useClientStylize) {
        const styled = await stylizeImage(uploadedImage, style);
        const confirm = await fetch("/api/convert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: styled,
            style,
            preStyled: true,
            userId: user?.id,
          }),
        });
        const confirmed = await confirm.json();
        if (confirmed.wallet != null || confirmed.credits != null) applyCreditResponse(confirmed);
        if (confirmed.imageUrl) {
          setImageUrl(confirmed.imageUrl);
          setConvertNotice(`✓ ${style} style applied to your photo`);
        } else if (confirmed.error === "credits_exhausted") {
          openCreditsGate();
        } else {
          await refreshCredits();
          setError(confirmed.error ?? "Could not save converted image.");
        }
        return;
      }

      if (data.wallet != null || data.credits != null) applyCreditResponse(data);
      if (data.error === "credits_exhausted") {
        openCreditsGate();
      } else if (data.imageUrl) {
        setImageUrl(data.imageUrl);
        setConvertNotice(
          data.styledLocally
            ? `✓ ${style} style applied to your photo`
            : `✓ AI enhanced your photo in ${style} style`,
        );
      } else {
        await refreshCredits();
        setError(data.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      await refreshCredits();
      setError("Network error. Please try again.");
    } finally {
      setConverting(false);
    }
  };

  const activeImageUrl = memeMode && memeImageUrl ? memeImageUrl : imageUrl;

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

      <CreditBar
        status={creditStatus}
        onWatchAd={() => setShowRewardAd(true)}
      />

      {signupToast && (
        <p className="text-emerald-400 text-sm text-center bg-emerald-950/50 border border-emerald-800 rounded-xl px-4 py-2">
          {signupToast}
        </p>
      )}

      {/* Main Form */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl grid gap-6">

        {/* Mode Toggle: Create / Convert */}
        <div className="flex rounded-xl border border-zinc-700 overflow-hidden">
          <button
            type="button"
            onClick={() => { setMode("create"); setError(""); setImageUrl(""); setUploadedImage(null); }}
            className={`flex-1 py-3 text-sm font-semibold transition ${
              mode === "create"
                ? "bg-white text-black"
                : "bg-transparent text-zinc-400 hover:text-white"
            }`}
          >
            ✨ Create
          </button>
          <button
            type="button"
            onClick={() => { setMode("convert"); setError(""); setImageUrl(""); setUploadedImage(null); }}
            className={`flex-1 py-3 text-sm font-semibold transition ${
              mode === "convert"
                ? "bg-white text-black"
                : "bg-transparent text-zinc-400 hover:text-white"
            }`}
          >
            🔄 Convert
          </button>
        </div>

        {/* Image Upload (Convert Mode) */}
        {mode === "convert" && (
          <>
          <div>
            <label className="text-zinc-400 text-sm font-medium mb-2 block">📤 Upload Your Image</label>
            <div
              className="border-2 border-dashed border-zinc-700 rounded-2xl p-6 text-center cursor-pointer hover:border-zinc-500 transition"
              onClick={() => document.getElementById("image-upload-input")?.click()}
            >
              {uploadedImage ? (
                <div className="relative inline-block">
                  <img
                    src={uploadedImage}
                    alt="Uploaded"
                    className="max-h-64 rounded-xl mx-auto"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedImage(null);
                      setImageUrl("");
                    }}
                    className="absolute -top-2 -right-2 bg-red-600 text-white w-6 h-6 rounded-full text-xs font-bold hover:bg-red-500 transition"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div>
                  <div className="text-4xl mb-2">📁</div>
                  <p className="text-zinc-400 text-sm">Click to upload or drag & drop</p>
                  <p className="text-zinc-600 text-xs mt-1">PNG, JPG, WEBP up to 5MB</p>
                </div>
              )}
              <input
                id="image-upload-input"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    setError("Image too large. Maximum 5MB.");
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = (ev) => {
                    setUploadedImage(ev.target?.result as string);
                    setError("");
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </div>
          </div>

          <div>
            <label className="text-zinc-400 text-sm font-medium mb-2 block">
              📝 Describe changes <span className="text-zinc-600">(optional)</span>
            </label>
            <textarea
              placeholder="e.g. make background darker, add neon glow..."
              value={convertPrompt}
              onChange={(e) => setConvertPrompt(e.target.value)}
              className="w-full bg-black border border-zinc-700 rounded-2xl p-4 min-h-[90px] outline-none resize-none text-white placeholder:text-zinc-600 focus:border-zinc-500 transition"
            />
            <p className="text-zinc-600 text-xs mt-2">
              Style buttons apply automatically — 1 credit per convert
            </p>
          </div>
          </>
        )}

        {/* Create Mode Sections */}
        {mode === "create" && (
          <>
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
          </>
        )}

        {/* Style (shown in both modes) */}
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

        {/* Meme Mode (shown in both modes) */}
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

        {/* Out-of-credits CTA — visible only when wallet is empty and
            the daily limit has not been hit. This is the primary way
            the user is led into the reward-ad flow. */}
        {creditStatus?.canWatchAd && (
          <button
            type="button"
            onClick={() => setShowRewardAd(true)}
            className="w-full bg-emerald-500 text-black rounded-2xl py-4 min-h-[52px] font-bold text-base hover:bg-emerald-400 transition active:scale-95 touch-manipulation flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(16,185,129,0.35)]"
          >
            <span aria-hidden>📺</span>
            <span>Watch a 2-min ad to get +5 credits</span>
          </button>
        )}

        {/* Action Button */}
        {mode === "create" ? (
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
        ) : (
          <button
            type="button"
            disabled={converting || !uploadedImage}
            onClick={handleConvert}
            className="w-full bg-white text-black rounded-2xl py-4 min-h-[52px] font-bold text-lg disabled:opacity-40 hover:bg-zinc-100 transition active:scale-95 touch-manipulation"
          >
            {converting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin inline-block">⏳</span> Converting...
              </span>
            ) : "🔄 Convert Image"}
          </button>
        )}

      </div>

      {/* Image Preview */}
      {((loading || converting) || imageUrl) && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex flex-col items-center gap-4 min-h-[300px] justify-center">
          {(loading || converting) ? (
            <div className="text-center">
              <div className="text-5xl animate-pulse mb-4">🎨</div>
              <p className="text-zinc-400 font-medium">
                {mode === "create" ? "Creating your image..." : "Converting your image..."}
              </p>
              <p className="text-zinc-600 text-sm mt-2">
                {mode === "convert" ? "Applying style to your photo…" : "This may take 15–30 seconds"}
              </p>
            </div>
          ) : memeMode && hasMemeText ? (
            <>
              <MemeEditor
                imageUrl={imageUrl}
                topText={memeTopText}
                bottomText={memeBottomText}
                onRendered={setMemeImageUrl}
              />
              <ImageActions
                imageUrl={activeImageUrl}
                downloadLabel="Download Meme"
                disabled={!memeImageUrl}
              />
            </>
          ) : mode === "convert" && uploadedImage ? (
            <>
              {convertNotice && (
                <p className="text-emerald-400 text-sm bg-emerald-950/50 border border-emerald-800 rounded-xl px-4 py-2 w-full text-center">
                  {convertNotice}
                </p>
              )}
              <div className="grid sm:grid-cols-2 gap-4 w-full">
                <div className="text-center">
                  <p className="text-zinc-500 text-xs mb-2 uppercase tracking-wider">Original</p>
                  <img
                    src={uploadedImage}
                    alt="Original upload"
                    className="rounded-xl max-w-full mx-auto border border-zinc-700"
                  />
                </div>
                <div className="text-center">
                  <p className="text-zinc-500 text-xs mb-2 uppercase tracking-wider">{style} Result</p>
                  <img
                    src={imageUrl}
                    alt="Converted by EditX.AI"
                    className="rounded-xl max-w-full mx-auto border border-white/20 shadow-lg"
                  />
                </div>
              </div>
              <ImageActions imageUrl={imageUrl} downloadLabel="Download" />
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
              <ImageActions imageUrl={imageUrl} downloadLabel="Download" />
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