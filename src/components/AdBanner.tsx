"use client";

import { useEffect, useRef } from "react";

export default function AdBanner({ placement = "inline" }: { placement?: "inline" | "sticky" }) {
  const adRef = useRef<HTMLDivElement>(null);
  const isSticky = placement === "sticky";

  useEffect(() => {
    if (!adRef.current) return;
    
    // Clear previous content
    adRef.current.innerHTML = '';
    
    // Create Adsterra banner script
    const script1 = document.createElement('script');
    script1.innerHTML = `
      atOptions = {
        'key': '3cdfb3b1febaf8c8ec30ef09b6645c9d',
        'format': 'iframe',
        'height': 50,
        'width': 320,
        'params': {}
      };
    `;
    
    const script2 = document.createElement('script');
    script2.src = 'https://www.highperformanceformat.com/3cdfb3b1febaf8c8ec30ef09b6645c9d/invoke.js';
    
    adRef.current.appendChild(script1);
    adRef.current.appendChild(script2);
  }, []);

  return (
    <div
      className={
        isSticky
          ? "mt-8 md:mt-0 md:fixed md:bottom-0 md:left-0 md:right-0 md:z-30 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          : "w-full"
      }
    >
      <div className="max-w-3xl mx-auto rounded-xl border border-dashed border-zinc-700 bg-zinc-900/80 overflow-hidden p-4 text-center">
        <div className="text-zinc-600 text-xs mb-2">📢 Advertisement</div>
        <div ref={adRef} className="flex justify-center items-center min-h-[50px]" />
      </div>
    </div>
  );
}
