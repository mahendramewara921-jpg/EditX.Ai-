import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

const posts = [
  {
    slug: "how-to-create-ai-images-with-editx",
    title: "How to Create Stunning AI Images with EditX.AI – Complete Guide",
    excerpt: "Learn how to generate beautiful AI images for free using EditX.AI. Step-by-step guide with tips for best results.",
    date: "June 3, 2026",
    readTime: "5 min read",
    tags: ["Guide", "AI Art", "Tutorial"],
  },
  {
    slug: "best-ai-image-prompts-for-beginners",
    title: "50+ Best AI Image Prompts for Beginners (Copy & Paste)",
    excerpt: "Get started with these amazing AI image prompts. From anime to cyberpunk - copy, paste and create stunning art instantly.",
    date: "June 2, 2026",
    readTime: "8 min read",
    tags: ["Prompts", "Tips", "AI Art"],
  },
  {
    slug: "ai-image-generator-free-vs-paid",
    title: "Free AI Image Generators vs Paid – Which One is Better?",
    excerpt: "Comparing free and paid AI image generators. Is EditX.AI's free plan enough? Honest comparison with pros and cons.",
    date: "May 30, 2026",
    readTime: "6 min read",
    tags: ["Comparison", "Review", "AI Tools"],
  },
  {
    slug: "how-to-earn-free-credits-on-editx",
    title: "How to Earn Free Credits on EditX.AI – Watch Ads & Sign Up Bonus",
    excerpt: "Don't run out of credits! Learn how to earn extra free credits by watching ads and signing up for a bonus.",
    date: "May 28, 2026",
    readTime: "4 min read",
    tags: ["Credits", "Free", "Tips"],
  },
  {
    slug: "ai-art-styles-explained",
    title: "AI Art Styles Explained – Anime, 3D, Cyberpunk, Realistic & Watercolor",
    excerpt: "Understanding different AI art styles available on EditX.AI. Which style to choose for your project?",
    date: "May 25, 2026",
    readTime: "7 min read",
    tags: ["Styles", "Guide", "AI Art"],
  },
  {
    slug: "what-is-ai-image-generation",
    title: "What is AI Image Generation? A Beginner's Guide (2026)",
    excerpt: "New to AI image generation? This beginner-friendly guide explains everything you need to know about text-to-image AI.",
    date: "May 22, 2026",
    readTime: "6 min read",
    tags: ["Beginner", "Guide", "Technology"],
  },
];

export default function BlogPage() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">📝 EditX.AI Blog</h1>
          <p className="text-zinc-400 max-w-2xl mx-auto">
            AI image generation tips, tricks, guides aur latest updates. Apni creativity ko boost karein!
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 hover:border-zinc-600 transition-all duration-300"
            >
              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h2 className="text-xl font-semibold mb-3 group-hover:text-blue-400 transition-colors">
                {post.title}
              </h2>
              <p className="text-zinc-400 text-sm mb-4 line-clamp-2">
                {post.excerpt}
              </p>
              <div className="flex items-center gap-4 text-xs text-zinc-600">
                <span>{post.date}</span>
                <span>•</span>
                <span>{post.readTime}</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-zinc-500">
            Aur bhi articles jald aane wale hain! 🚀
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}