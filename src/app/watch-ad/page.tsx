import WatchAdClient from "./WatchAdClient";
import { Suspense } from "react";

export const metadata = {
  title: "Watch ad to earn credits · EditX.AI",
  description: "Watch a short ad to earn +5 credits on EditX.AI.",
  robots: { index: false, follow: false },
};

export default function WatchAdPage() {
  return (
    <Suspense fallback={<AdLoading />}>
      <WatchAdClient />
    </Suspense>
  );
}

function AdLoading() {
  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <p className="text-zinc-400">Loading ad…</p>
    </main>
  );
}
