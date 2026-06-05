import AdSlot from "./AdSlot";

export default function AdBanner({ placement = "inline" }: { placement?: "inline" | "sticky" }) {
  const isSticky = placement === "sticky";

  return (
    <div
      className={
        isSticky
          ? "mt-8 md:mt-0 md:fixed md:bottom-0 md:left-0 md:right-0 md:z-30 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur px-4 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          : "w-full"
      }
    >
      <div className="max-w-3xl mx-auto rounded-xl border border-dashed border-zinc-700 bg-zinc-900/80 overflow-hidden">
        <AdSlot
          snippetFile="adsterra-sticky.html"
          placeholder="Adsterra banner (bottom)"
          minHeight={isSticky ? 72 : 100}
        />
      </div>
    </div>
  );
}
