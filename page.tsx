"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

/**
 * EditX.AI Reward Ad System
 * This page handles the 2-minute ad viewing logic to reward users with 5 credits.
 */
export default function RewardAdPage() {
  const [timeLeft, setTimeLeft] = useState(120); // 120 seconds = 2 minutes
  const [isFinished, setIsFinished] = useState(false);
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [isClaiming, setIsClaiming] = useState(false);
  const router = useRouter();
  const supabase = createClientComponentClient();

  // Timer Logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Credit Claiming Logic
  const claimCredits = async () => {
    setIsClaiming(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      // Update user credits (+5)
      const { error } = await supabase.rpc('increment_credits', { 
        user_id: user.id, 
        amount: 5 
      });

      if (error) throw error;

      alert("Success! 5 Credits added to your account.");
      router.push("/"); // Back to main image generator
    } catch (err) {
      console.error(err);
      alert("Error adding credits. Please try again.");
    } finally {
      setIsClaiming(false);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="flex flex-col h-screen w-full bg-white overflow-hidden">
      {/* Sticky Header with Timer */}
      <header className="h-16 bg-zinc-900 border-b border-zinc-700 flex items-center justify-between px-6 shadow-xl z-50">
        <div className="text-blue-400 font-black text-xl italic tracking-tighter">EDITX.AI</div>
        
        <div className="flex items-center gap-4">
          {!isFinished ? (
            <div className="bg-zinc-800 px-4 py-2 rounded-md font-mono text-white flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              Wait: {formatTime(timeLeft)}
            </div>
          ) : (
            <button
              onClick={() => setShowRewardModal(true)}
              className="bg-red-600 hover:bg-red-700 text-white px-8 py-2 rounded font-bold transition-all transform hover:scale-105"
            >
              Close Ad
            </button>
          )}
        </div>
      </header>

      {/* Ad Website Content (Adsterra Smartlink) */}
      <div className="flex-1 w-full relative bg-gray-50">
        <iframe
          src="https://www.effectivecpmnetwork.com/fnhqhb7u8?key=476abe677d2d0f839d45497caf0dcc98"
          className="w-full h-full border-none"
          title="Sponsored Content"
        />

        {/* Reward Modal - Opens when user clicks Close Ad */}
        {showRewardModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md">
            <div className="bg-white p-10 rounded-3xl shadow-2xl text-center max-w-sm mx-4 transform transition-all animate-in fade-in zoom-in duration-300">
              <div className="text-6xl mb-4">⚡</div>
              <h2 className="text-2xl font-black text-zinc-900 mb-2">Claim Your Credits</h2>
              <p className="text-zinc-500 mb-8 text-sm">Thank you for supporting EditX AI! Click below to receive your credits.</p>
              <button
                onClick={claimCredits}
                disabled={isClaiming}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-2xl font-black text-xl transition-all shadow-lg active:scale-95 disabled:opacity-50"
              >
                {isClaiming ? "Processing..." : "GET 5 CREDITS"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}