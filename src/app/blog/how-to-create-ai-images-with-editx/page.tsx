import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function BlogPost1() {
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
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">Guide</span>
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">AI Art</span>
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">Tutorial</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          How to Create Stunning AI Images with EditX.AI – Complete Guide
        </h1>

        <div className="flex items-center gap-4 text-sm text-zinc-500 mb-10">
          <span>June 3, 2026</span>
          <span>•</span>
          <span>5 min read</span>
        </div>

        <div className="prose prose-invert max-w-none space-y-6 text-zinc-300">
          <p className="text-lg leading-relaxed">
            AI image generation has become incredibly popular, and <strong>EditX.AI</strong> makes it easy and free for everyone. Whether you want to create anime characters, cyberpunk landscapes, or realistic photos, this guide will walk you through everything.
          </p>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">What is EditX.AI?</h2>
          <p>
            EditX.AI is a <strong>free AI image generator</strong> that transforms your text descriptions into stunning images. You get <strong>5 free images daily</strong> without any signup required. It supports multiple artistic styles and aspect ratios.
          </p>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">Step-by-Step Guide</h2>

          <h3 className="text-xl font-semibold text-white mt-8 mb-3">Step 1: Go to the Homepage</h3>
          <p>
            Visit EditX.AI and you'll see the generator form right on the homepage. No registration needed - just start creating!
          </p>

          <h3 className="text-xl font-semibold text-white mt-8 mb-3">Step 2: Write Your Prompt</h3>
          <p>
            A <strong>prompt</strong> is a text description of the image you want to create. Be descriptive! For example:
          </p>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 my-4">
            <code className="text-sm text-green-300">
              &ldquo;a magical forest with glowing mushrooms, fairy lights, purple and blue color scheme, digital art&rdquo;
            </code>
          </div>

          <h3 className="text-xl font-semibold text-white mt-8 mb-3">Step 3: Choose a Style</h3>
          <p>
            EditX.AI offers <strong>5 unique styles</strong>:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Anime</strong> - Japanese animation style with bold colors</li>
            <li><strong>3D</strong> - Rendered 3D look with depth</li>
            <li><strong>Cyberpunk</strong> - Neon-lit futuristic aesthetic</li>
            <li><strong>Realistic</strong> - Photo-realistic images</li>
            <li><strong>Watercolor</strong> - Soft artistic watercolor effect</li>
          </ul>

          <h3 className="text-xl font-semibold text-white mt-8 mb-3">Step 4: Select Aspect Ratio</h3>
          <p>
            Choose the right size for your needs:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Square (1:1)</strong> - Perfect for social media</li>
            <li><strong>Portrait (3:4)</strong> - Great for stories and Pinterest</li>
            <li><strong>Landscape (16:9)</strong> - Ideal for YouTube thumbnails</li>
            <li><strong>Wide (4:3)</strong> - General purpose</li>
          </ul>

          <h3 className="text-xl font-semibold text-white mt-8 mb-3">Step 5: Generate!</h3>
          <p>
            Click the <strong>Generate</strong> button and wait a few seconds. Your AI image will be ready to download - no watermark, completely free!
          </p>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">Tips for Better Results</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Use <strong>descriptive words</strong> - colors, lighting, mood, setting</li>
            <li>Mention art styles like &ldquo;digital art&rdquo;, &ldquo;oil painting&rdquo;, &ldquo;pencil sketch&rdquo;</li>
            <li>Include <strong>details</strong> about the subject (e.g., &ldquo;blue eyes, long hair, smiling&rdquo;)</li>
            <li>Keep prompts <strong>concise but vivid</strong></li>
          </ul>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">How to Get More Credits</h2>
          <p>
            Running out of credits? No problem! You can:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Watch ads to earn <strong>extra credits</strong></li>
            <li><strong>Sign up</strong> to get a +5 bonus credits</li>
            <li>Wait for daily reset (5 free credits every day)</li>
          </ul>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mt-10">
            <p className="text-center text-zinc-400">
              💡 Start creating your AI images now at{" "}
              <a href="/" className="text-blue-400 hover:underline">EditX.AI</a> - completely free!
            </p>
          </div>
        </div>
      </article>
      <Footer />
    </main>
  );
}