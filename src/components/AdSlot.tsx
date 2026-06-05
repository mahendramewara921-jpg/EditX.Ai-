"use client";

import { useEffect, useRef, useState } from "react";

type AdSlotProps = {
  /** Path under /public/ads/ e.g. "adsterra-sticky.html" */
  snippetFile?: string;
  /** Fallback when no snippet file or env */
  placeholder?: string;
  className?: string;
  minHeight?: number;
};

function runScripts(container: HTMLElement) {
  const scripts = container.querySelectorAll("script");
  scripts.forEach((old) => {
    const script = document.createElement("script");
    for (const attr of old.attributes) {
      script.setAttribute(attr.name, attr.value);
    }
    script.textContent = old.textContent;
    old.parentNode?.replaceChild(script, old);
  });
}

export default function AdSlot({
  snippetFile,
  placeholder = "Advertisement",
  className = "",
  minHeight = 90,
}: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [hasAd, setHasAd] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;

    async function load() {
      const el = ref.current;
      if (!el) return;

      const envKey =
        snippetFile === "adsterra-reward.html"
          ? process.env.NEXT_PUBLIC_ADSTERRA_REWARD_HTML
          : snippetFile === "adsterra-sticky.html"
            ? process.env.NEXT_PUBLIC_ADSTERRA_STICKY_HTML
            : undefined;

      const htmlFromEnv = envKey?.trim();
      if (htmlFromEnv) {
        el.innerHTML = htmlFromEnv;
        runScripts(el);
        if (!cancelled) {
          setHasAd(true);
          setReady(true);
        }
        return;
      }

      if (!snippetFile) {
        setReady(true);
        return;
      }

      try {
        const res = await fetch(`/ads/${snippetFile}`);
        if (!res.ok) throw new Error("missing");
        const html = await res.text();
        if (html.includes("PASTE_ADSTERRA") || html.trim().length < 20) {
          setReady(true);
          return;
        }
        el.innerHTML = html;
        runScripts(el);
        if (!cancelled) {
          setHasAd(true);
          setReady(true);
        }
      } catch {
        if (!cancelled) setReady(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [snippetFile]);

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{ minHeight }}
    >
      <div ref={ref} className="w-full min-h-[inherit] flex items-center justify-center" />
      {ready && !hasAd && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-zinc-600 uppercase tracking-wider text-[10px]">Ad</span>
          <p className="text-zinc-500 text-xs mt-1">{placeholder}</p>
          <p className="text-zinc-600 text-[10px] mt-1">Adsterra code → public/ads/ or .env</p>
        </div>
      )}
    </div>
  );
}
