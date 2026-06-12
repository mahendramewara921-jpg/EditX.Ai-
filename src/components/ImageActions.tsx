"use client";

import { useState } from "react";
import ShareModal from "./ShareModal";

type Props = {
  imageUrl: string;
  downloadLabel?: string;
  disabled?: boolean;
};

export default function ImageActions({
  imageUrl,
  downloadLabel = "Download Image",
  disabled = false,
}: Props) {
  const [showShare, setShowShare] = useState(false);

  const download = async () => {
    if (!imageUrl || disabled) return;
    try {
      const res = await fetch(imageUrl);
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
      window.open(imageUrl, "_blank");
    }
  };

  return (
    <>
      <div className="flex flex-wrap justify-center gap-3 w-full">
        <button
          type="button"
          onClick={download}
          disabled={disabled}
          className="bg-white text-black px-6 sm:px-8 py-3 rounded-xl font-bold hover:bg-zinc-100 transition active:scale-95 disabled:opacity-40 touch-manipulation min-h-[48px]"
        >
          📥 {downloadLabel}
        </button>
        <button
          type="button"
          onClick={() => setShowShare(true)}
          disabled={disabled}
          className="border border-zinc-600 text-white px-6 sm:px-8 py-3 rounded-xl font-bold hover:border-white hover:bg-zinc-800 transition active:scale-95 disabled:opacity-40 touch-manipulation min-h-[48px]"
        >
          📤 Share
        </button>
      </div>

      {showShare && (
        <ShareModal imageUrl={imageUrl} onClose={() => setShowShare(false)} />
      )}
    </>
  );
}
