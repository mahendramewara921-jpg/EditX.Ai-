export default function HeroSection() {
  return (
    <section className="text-center py-10 md:py-16 px-4">

      <div className="inline-block bg-zinc-900 border border-zinc-700 text-zinc-400 text-xs px-4 py-2 rounded-full mb-6">
        ✨ Free AI Images — 5 credits, watch ads for more (30/day)
      </div>

      <h1 className="text-3xl sm:text-5xl md:text-7xl font-bold leading-tight tracking-tight">
        Create Stunning
        <span className="block text-zinc-500 mt-2">AI Images Instantly</span>
      </h1>

      <p className="text-zinc-500 mt-6 max-w-xl mx-auto text-base md:text-lg leading-relaxed">
        Type your idea, pick a style and aspect ratio — EditX.AI generates
        beautiful images in seconds using advanced AI.
      </p>

      <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-zinc-600">
        <span>🎨 5 Art Styles</span>
        <span>📐 3 Aspect Ratios</span>
        <span>⚡ Smart Prompt Enhancer</span>
        <span>🔒 Secure & Private</span>
      </div>

    </section>
  );
}
