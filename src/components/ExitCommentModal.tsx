"use client";

import { useState } from "react";

interface Props {
  userName: string;
  userId: string;
  onDone: () => void;
}

export default function ExitCommentModal({ userName, userId, onDone }: Props) {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!comment.trim()) { onDone(); return; }
    setLoading(true);

    await fetch("/api/comment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        comment,
        user_id: userId,
        user_name: userName,
        rating,
      }),
    });

    setLoading(false);
    setDone(true);
    setTimeout(onDone, 1500);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-8 max-w-sm w-full shadow-2xl">

        {done ? (
          <div className="text-center py-4">
            <div className="text-5xl mb-3">🙏</div>
            <p className="text-white font-bold text-lg">Thank you, {userName}!</p>
            <p className="text-zinc-500 text-sm mt-1">Your feedback has been saved.</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">👋</div>
              <h2 className="text-xl font-bold">Before you go, {userName}!</h2>
              <p className="text-zinc-500 text-sm mt-1">Share your experience with EditX.AI</p>
            </div>

            {/* Star Rating */}
            <div className="mb-4">
              <p className="text-zinc-400 text-sm mb-2">Rate your experience</p>
              <div className="flex gap-2 justify-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`text-3xl transition-transform hover:scale-110 ${
                      star <= rating ? "opacity-100" : "opacity-30"
                    }`}
                  >
                    ⭐
                  </button>
                ))}
              </div>
            </div>

            <textarea
              placeholder="Tell us what you think... (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-black border border-zinc-700 rounded-2xl p-4 min-h-[100px] outline-none resize-none text-white placeholder:text-zinc-600 focus:border-zinc-500 transition text-sm mb-4"
            />

            <div className="flex gap-3">
              <button
                disabled={loading}
                onClick={handleSubmit}
                className="flex-1 bg-white text-black rounded-xl py-3 font-bold disabled:opacity-40 hover:bg-zinc-100 transition"
              >
                {loading ? "Saving..." : "Submit & Logout"}
              </button>
              <button
                onClick={onDone}
                className="px-4 border border-zinc-700 rounded-xl text-zinc-400 hover:border-zinc-500 transition text-sm"
              >
                Skip
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
