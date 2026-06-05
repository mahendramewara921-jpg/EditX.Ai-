"use client";

import { useState } from "react";

type Props = {
  userName?: string;
  userId?: string;
  onClose: () => void;
};

export default function ExitFeedbackModal({ userName, userId, onClose }: Props) {
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (!comment.trim()) {
      onClose();
      return;
    }
    setLoading(true);
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        comment,
        rating,
        user_id: userId ?? null,
        user_name: userName ?? "Guest",
      }),
    });
    setLoading(false);
    setDone(true);
    sessionStorage.setItem("editx_exit_feedback_done", "1");
    setTimeout(onClose, 1200);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] px-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-6 max-w-sm w-full shadow-2xl">
        {done ? (
          <div className="text-center py-4">
            <p className="text-4xl mb-2">🙏</p>
            <p className="font-bold">Thank you!</p>
            <p className="text-zinc-500 text-sm">Feedback saved.</p>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold text-center">Leaving already?</h2>
            <p className="text-zinc-500 text-sm text-center mt-1 mb-4">
              Quick feedback helps us improve EditX.AI
            </p>
            <div className="flex gap-1 justify-center mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-2xl ${star <= rating ? "opacity-100" : "opacity-30"}`}
                >
                  ⭐
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you like or miss?"
              className="w-full bg-black border border-zinc-700 rounded-xl p-3 min-h-[90px] text-sm text-white outline-none mb-4"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={submit}
                className="flex-1 bg-white text-black rounded-xl py-2.5 font-bold text-sm disabled:opacity-50"
              >
                {loading ? "Saving…" : "Submit"}
              </button>
              <button
                type="button"
                onClick={() => {
                  sessionStorage.setItem("editx_exit_feedback_done", "1");
                  onClose();
                }}
                className="px-4 border border-zinc-700 rounded-xl text-zinc-500 text-sm"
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
