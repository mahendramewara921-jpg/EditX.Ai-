"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type AdSlotKind = "sticky" | "reward";

type AdSlotProps = {
  kind: AdSlotKind;
  placeholder?: string;
  className?: string;
};

const SLOT_CONFIG: Record<
  AdSlotKind,
  { keyEnv: string; htmlEnv: string; width: number; height: number; file: string }
> = {
  sticky: {
    keyEnv: "NEXT_PUBLIC_ADSTERRA_STICKY_KEY",
    htmlEnv: "NEXT_PUBLIC_ADSTERRA_STICKY_HTML",
    width: 320,
    height: 50,
    file: "adsterra-sticky.html",
  },
  reward: {
    keyEnv: "NEXT_PUBLIC_ADSTERRA_REWARD_KEY",
    htmlEnv: "NEXT_PUBLIC_ADSTERRA_REWARD_HTML",
    width: 300,
    height: 250,
    file: "adsterra-reward.html",
  },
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

function buildAdsterraIframeHtml(adKey: string, width: number, height: number) {
  const host =
    process.env.NEXT_PUBLIC_ADSTERRA_INVOKE_HOST?.trim() || "www.highperformanceformat.com";
  const atOptions = JSON.stringify({
    key: adKey,
    format: "iframe",
    height,
    width,
    params: {},
  });

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;min-height:${height}px}</style></head><body><script>atOptions=${atOptions};<\/script><script src="https://${host}/${adKey}/invoke.js"><\/script></body></html>`;
}

export default function AdSlot({
  kind,
  placeholder = "Advertisement",
  className = "",
}: AdSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [hasAd, setHasAd] = useState(false);
  const [iframeSrc, setIframeSrc] = useState<string | null>(null);

  const cfg = SLOT_CONFIG[kind];
  const minHeight = cfg.height + 8;

  const adKey = useMemo(() => {
    const stickyKey = process.env.NEXT_PUBLIC_ADSTERRA_STICKY_KEY?.trim() || "";
    const rewardKey = process.env.NEXT_PUBLIC_ADSTERRA_REWARD_KEY?.trim() || "";
    if (kind === "sticky") return stickyKey;
    // Fall back to sticky key if reward-specific key is not configured
    return rewardKey || stickyKey;
  }, [kind]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let cancelled = false;

    async function load() {
      const el = ref.current;
      if (!el) return;

      el.innerHTML = "";
      setIframeSrc(null);

      if (adKey) {
        if (!cancelled) {
          setIframeSrc(buildAdsterraIframeHtml(adKey, cfg.width, cfg.height));
          setHasAd(true);
          setReady(true);
        }
        return;
      }

      const htmlFromEnv =
        kind === "sticky"
          ? process.env.NEXT_PUBLIC_ADSTERRA_STICKY_HTML?.trim()
          : process.env.NEXT_PUBLIC_ADSTERRA_REWARD_HTML?.trim();

      if (htmlFromEnv) {
        el.innerHTML = htmlFromEnv;
        runScripts(el);
        if (!cancelled) {
          setHasAd(true);
          setReady(true);
        }
        return;
      }

      try {
        const res = await fetch(`/ads/${cfg.file}`);
        if (!res.ok) throw new Error("missing");
        const html = await res.text();
        if (html.includes("PASTE_ADSTERRA") || html.trim().length < 20) {
          if (!cancelled) setReady(true);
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
  }, [adKey, cfg.file, cfg.height, cfg.width, kind]);

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${className}`}
      style={{ minHeight }}
    >
      {iframeSrc ? (
        <iframe
          title={`Adsterra ${kind}`}
          srcDoc={iframeSrc}
          width={cfg.width}
          height={cfg.height}
          className="border-0 max-w-full"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation allow-forms"
          loading="lazy"
        />
      ) : (
        <div ref={ref} className="w-full min-h-[inherit] flex items-center justify-center" />
      )}
      {ready && !hasAd && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-zinc-600 uppercase tracking-wider text-[10px]">Ad</span>
          <p className="text-zinc-500 text-xs mt-1">{placeholder}</p>
          <p className="text-zinc-600 text-[10px] mt-1">
            .env.local → NEXT_PUBLIC_ADSTERRA_{kind === "sticky" ? "STICKY" : "REWARD"}_KEY
          </p>
        </div>
      )}
    </div>
  );
}
