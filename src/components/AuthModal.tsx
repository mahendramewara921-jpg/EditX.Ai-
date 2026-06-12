"use client";

import { useState } from "react";

interface Props {
  onSuccess: (user: { id: string; name: string; email: string }, meta?: { isSignup: boolean }) => void;
  onClose: () => void;
}

function EyeIcon({ off }: { off?: boolean }) {
  if (off) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function AuthModal({ onSuccess, onClose }: Props) {
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (loading) return;
    if (!email.trim() || !password.trim()) { setError("Email and password are required"); return; }
    if (mode === "signup" && !name.trim()) { setError("Name is required"); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters"); return; }

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, name: name.trim() }),
      });

      const data = await res.json();

      if (data.error) {
        setError(data.error);
      } else {
        onSuccess(
          {
            id: data.user?.id ?? "",
            name: data.user?.user_metadata?.full_name ?? (name || email.split("@")[0]),
            email: email.trim(),
          },
          { isSignup: mode === "signup" }
        );
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-3xl p-8 max-w-sm w-full shadow-2xl">

        <h2 className="text-xl font-bold text-center mb-1">
          {mode === "signup" ? "Create Account" : "Welcome Back"}
        </h2>
        <p className="text-zinc-500 text-sm text-center mb-5">
          {mode === "signup" ? "Join EditX.AI for free" : "Login to continue"}
        </p>

        <div className="flex gap-2 mb-5 bg-black rounded-xl p-1">
          {(["signup", "login"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => { setMode(m); setError(""); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === m ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              {m === "signup" ? "Sign Up" : "Login"}
            </button>
          ))}
        </div>

        <div className="grid gap-3">
          {mode === "signup" && (
            <input
              type="text"
              placeholder="Your Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              className="bg-black border border-zinc-700 rounded-xl px-4 py-3 outline-none text-white placeholder:text-zinc-600 focus:border-zinc-400 transition w-full"
            />
          )}
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
            className="bg-black border border-zinc-700 rounded-xl px-4 py-3 outline-none text-white placeholder:text-zinc-600 focus:border-zinc-400 transition w-full"
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              className="bg-black border border-zinc-700 rounded-xl px-4 py-3 pr-12 outline-none text-white placeholder:text-zinc-600 focus:border-zinc-400 transition w-full"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition touch-manipulation"
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>

          {error && (
            <div className="text-red-400 text-sm bg-red-950 border border-red-800 rounded-xl px-4 py-3">
              ⚠ {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={handleSubmit}
            className="bg-white text-black rounded-xl py-3 font-bold disabled:opacity-50 hover:bg-zinc-100 transition mt-1"
          >
            {loading ? "Please wait..." : mode === "signup" ? "Create Account" : "Login"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="text-zinc-600 text-sm hover:text-zinc-400 transition text-center py-1"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
