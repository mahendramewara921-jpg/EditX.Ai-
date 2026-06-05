import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function BlogPost2() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <article className="max-w-3xl mx-auto px-4 py-20">
        <div className="mb-8">
          <Link href="/blog" className="text-zinc-500 hover:text-white transition text-sm">
            ← Back to Blog
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">Prompts</span>
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">Tips</span>
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">AI Art</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          50+ Best AI Image Prompts for Beginners (Copy & Paste)
        </h1>

        <div className="flex items-center gap-4 text-sm text-zinc-500 mb-10">
          <span>June 2, 2026</span>
          <span>•</span>
          <span>8 min read</span>
        </div>

        <div className="space-y-6 text-zinc-300">
          <p className="text-lg">
            Starting with AI image generation? Here are <strong>50+ ready-to-use prompts</strong> you can copy and paste directly into EditX.AI to create stunning images instantly!
          </p>

          <h2 className="text-2xl font-bold text-white mt-10">🎨 Anime Style Prompts</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"a cute anime girl with pink hair, blue eyes, wearing a school uniform, cherry blossoms in background, sunset lighting, detailed anime art style"</code>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"anime samurai warrior with katana, full armor, storm clouds, dramatic lighting, epic battle scene, high quality anime art"</code>
          </div>

          <h2 className="text-2xl font-bold text-white mt-10">🌃 Cyberpunk Style Prompts</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"cyberpunk city street at night, neon signs, rain, holographic advertisements, futuristic cars, purple and blue lighting"</code>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"cyberpunk hacker in a dark room, multiple screens, green neon glow, futuristic tech, digital rain, matrix style"</code>
          </div>

          <h2 className="text-2xl font-bold text-white mt-10">📸 Realistic Style Prompts</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"beautiful sunset over ocean waves, golden hour, tropical beach, palm trees, photorealistic, 8k quality, HDR"</code>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"a majestic lion in the savanna, golden sunlight, grass, dramatic clouds, wildlife photography, highly detailed"</code>
          </div>

          <h2 className="text-2xl font-bold text-white mt-10">🧊 3D Style Prompts</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"cute 3D Disney style character, a small robot with big eyes, colorful, Pixar animation style, soft lighting"</code>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-sm text-green-300 mb-2">Copy this:</p>
            <code className="text-sm">"3D rendered fantasy castle on a floating island, waterfalls, rainbows, magical glow, cinematic lighting"</code>
          </div>

          <h2 className="text-2xl font-bold text-white mt-10">🎨 Pro Tips</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Always include <strong>style keywords</strong> like "digital art", "oil painting", "pixel art"</li>
            <li>Add <strong>colors and lighting</strong> for better results</li>
            <li>Use <strong>EditX.AI's Smart Prompt Enhancer</strong> to improve your prompts</li>
            <li>Try different <strong>aspect ratios</strong> for different platforms</li>
            <li><strong>Experiment!</strong> Small changes in wording can give very different results</li>
          </ul>

          <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-800/30 rounded-2xl p-6 mt-10 text-center">
            <p className="text-zinc-300">
              🚀 Ready to create? Go to <a href="/" className="text-blue-400 hover:underline">EditX.AI</a> and start generating with these prompts!
            </p>
          </div>
        </div>
      </article>
      <Footer />
    </main>
  );
}