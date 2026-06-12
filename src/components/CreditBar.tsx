"use client";

import type { CreditStatus } from "@/lib/credits";

type Props = {
  status: CreditStatus | null;
  onWatchAd: () => void;
};

export default function CreditBar({ status, onWatchAd }: Props) {
  const dailyLimit = status?.dailyLimit ?? 30;
  const dailyUsed = status?.dailyUsed ?? 0;
  const dailyRemaining = Math.max(0, dailyLimit - dailyUsed);
  const batchSize = status?.batchSize ?? 5;
  const wallet = status?.wallet ?? batchSize;
  const walletEmpty = wallet <= 0;
  const dailyEmpty = dailyRemaining <= 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-zinc-900/80 border border-zinc-800 rounded-xl px-3 py-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span
          className={`tabular-nums px-2.5 py-1 rounded-lg border text-xs font-semibold ${
            dailyEmpty ? "border-red-800 text-red-400 bg-red-950/30" : "border-zinc-700 text-white bg-black/30"
          }`}
          title="Daily images left"
        >
          {dailyRemaining}/{dailyLimit} daily
        </span>
        <span
          className={`tabular-nums px-2.5 py-1 rounded-lg border text-xs font-semibold ${
            walletEmpty ? "border-red-800 text-red-400 bg-red-950/30" : "border-zinc-700 text-emerald-400 bg-black/30"
          }`}
          title="Batch credits"
        >
          {wallet}/{batchSize} credits
        </span>
      </div>

      {status?.canWatchAd && (
        <button
          type="button"
          onClick={onWatchAd}
          className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-950 border border-amber-700 text-amber-300 hover:border-amber-500 transition touch-manipulation shrink-0"
        >
          📺 +5 ad
        </button>
      )}
    </div>
  );
}
