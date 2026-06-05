import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AboutPage() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <section className="max-w-3xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-6">About EditX.AI</h1>
        <p className="text-zinc-400 leading-relaxed mb-4">
          EditX.AI is a modern AI-powered image generation platform that lets you create stunning visuals instantly using state-of-the-art AI models.
        </p>
        <p className="text-zinc-400 leading-relaxed mb-4">
          Simply describe what you want to see, choose your preferred style and aspect ratio, and our AI will generate a unique image for you in seconds.
        </p>
        <p className="text-zinc-400 leading-relaxed">
          We use Stable Diffusion XL for image generation to ensure the best possible results.
        </p>
      </section>
      <Footer />
    </main>
  );
}
