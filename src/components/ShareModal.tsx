"use client";

import { useEffect, useState } from "react";
import { canNativeShareFiles, copyImageToClipboard, nativeShareImage } from "@/utils/shareImage";

type Props = {
  imageUrl: string;
  onClose: () => void;
};

const APPS = [
  { id: "whatsapp", label: "WhatsApp", icon: "💬", hint: "Chat / Status" },
  { id: "instagram", label: "Instagram", icon: "📷", hint: "Story / DM" },
  { id: "facebook", label: "Facebook", icon: "📘", hint: "Post / Story" },
  { id: "telegram", label: "Telegram", icon: "✈️", hint: "Chat / Channel" },
  { id: "twitter", label: "X / Twitter", icon: "🐦", hint: "Post" },
  { id: "more", label: "More apps", icon: "📤", hint: "All apps" },
] as const;

export default function ShareModal({ imageUrl, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const nativeShare = canNativeShareFiles();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const openShareSheet = async () => {
    setLoading(true);
    setMessage("");
    try {
      const result = await nativeShareImage(imageUrl);
      if (result === "shared") {
        onClose();
        return;
      }
      if (result === "cancelled") {
        setMessage("");
        return;
      }
      setMessage("Is browser mein direct share nahi hai — Download karke gallery se share karo.");
    } catch {
      setMessage("Share fail — pehle Download karo, phir gallery se share karo.");
    } finally {
      setLoading(false);
    }
  };

  const handleAppPick = async () => {
    if (nativeShare) {
      await openShareSheet();
      return;
    }
    const copied = await copyImageToClipboard(imageUrl);
    if (copied) {
      setMessage("Image copy ho gayi! Ab WhatsApp / Instagram khol kar paste karo.");
    } else {
      setMessage("Mobile par kholo — wahan saari apps dikhengi. Ya Download karke share karo.");
    }
  };

  const handleCopy = async () => {
    setLoading(true);
    const ok = await copyImageToClipboard(imageUrl);
    setMessage(ok ? "✓ Image copied! Paste in any app." : "Copy not supported — use Download.");
    setLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      onClick={onClose}
    >
      <div
        className="bg-zinc-900 border border-zinc-700 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 pt-5 pb-3 border-b border-zinc-800">
          <h2 className="text-lg font-bold text-center">Share image</h2>
          <p className="text-zinc-500 text-xs text-center mt-1">
            App choose karo — Story, Status ya Chat mein lagao
          </p>
        </div>

        <div className="p-4 flex justify-center">
          <img
            src={imageUrl}
            alt="Share preview"
            className="max-h-36 rounded-xl border border-zinc-700 object-contain"
          />
        </div>

        <div className="px-4 pb-2 grid grid-cols-3 gap-3">
          {APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              disabled={loading}
              onClick={handleAppPick}
              className="flex flex-col items-center gap-1.5 p-3 rounded-2xl border border-zinc-800 bg-zinc-950 hover:border-zinc-500 hover:bg-zinc-800/80 transition active:scale-95 disabled:opacity-50 touch-manipulation"
            >
              <span className="text-2xl">{app.icon}</span>
              <span className="text-[11px] font-semibold text-white leading-tight">{app.label}</span>
              <span className="text-[9px] text-zinc-600 leading-tight">{app.hint}</span>
            </button>
          ))}
        </div>

        {nativeShare ? (
          <div className="px-4 pb-3">
            <button
              type="button"
              disabled={loading}
              onClick={openShareSheet}
              className="w-full bg-white text-black rounded-xl py-3 font-bold text-sm disabled:opacity-50 touch-manipulation"
            >
              {loading ? "Opening…" : "📱 Saari apps dikhao (Share menu)"}
            </button>
          </div>
        ) : (
          <div className="px-4 pb-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={loading}
              className="border border-zinc-600 text-white rounded-xl py-2.5 text-xs font-semibold hover:border-white transition"
            >
              📋 Copy image
            </button>
            <button
              type="button"
              onClick={onClose}
              className="border border-zinc-700 text-zinc-400 rounded-xl py-2.5 text-xs font-semibold"
            >
              Download first
            </button>
          </div>
        )}

        {message && (
          <p className="px-4 pb-3 text-amber-300 text-xs text-center">{message}</p>
        )}

        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full border border-zinc-700 text-zinc-400 rounded-xl py-2.5 text-sm hover:text-white transition"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
