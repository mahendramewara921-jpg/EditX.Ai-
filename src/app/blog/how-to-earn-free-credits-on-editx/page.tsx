import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function BlogPostCredits() {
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
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">Credits</span>
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">Free</span>
          <span className="text-xs px-3 py-1 rounded-full bg-zinc-800 text-zinc-400">Tips</span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          How to Earn Free Credits on EditX.AI – Watch Ads & Sign Up Bonus
        </h1>

        <div className="flex items-center gap-4 text-sm text-zinc-500 mb-10">
          <span>May 28, 2026</span>
          <span>•</span>
          <span>4 min read</span>
        </div>

        <div className="prose prose-invert max-w-none space-y-6 text-zinc-300">
          <p className="text-lg leading-relaxed">
            One of the best things about <strong>EditX.AI</strong> is that it gives you <strong>5 free images every day</strong>. But what if you need more? Don't worry - there are multiple ways to earn extra credits without paying anything!
          </p>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">Method 1: Daily Free Credits (5 Every Day)</h2>
          <p>
            Every day at midnight, your account gets <strong>5 fresh credits</strong> automatically. No strings attached - just come back each day and keep creating! You don't even need to sign up for this.
          </p>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">Method 2: Watch Ads for Extra Credits</h2>
          <p>
            Used up your 5 free credits? No problem! Just click on the <strong>"Watch Ad for Credits"</strong> button that appears when your credits run low.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Watch a short video ad</li>
            <li>Get <strong>instant extra credits</strong></li>
            <li>You can do this multiple times</li>
            <li>Totally free - just a few seconds of your time</li>
          </ul>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 my-4">
            <p className="text-sm text-zinc-400">
              💡 <strong>Pro Tip:</strong> Watching ads helps us keep EditX.AI free for everyone. Thank you for your support! 🙏
            </p>
          </div>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">Method 3: Sign Up Bonus (+5 Credits)</h2>
          <p>
            Want even more credits? <strong>Create a free account</strong> and get an instant <strong>+5 bonus credits</strong>!
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Sign up with your email</li>
            <li>Get <strong>+5 extra credits immediately</strong></li>
            <li>Total = 5 daily + 5 bonus = <strong>10 credits</strong> on your first day!</li>
            <li>Your credits and images are saved to your account</li>
            <li>It's completely free - no payment needed</li>
          </ul>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">Credit Summary Table</h2>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="text-left p-4 text-zinc-400 font-medium">Method</th>
                  <th className="text-left p-4 text-zinc-400 font-medium">Credits</th>
                  <th className="text-left p-4 text-zinc-400 font-medium">How Often</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-zinc-800">
                  <td className="p-4">Daily Free Credits</td>
                  <td className="p-4 text-green-400">5</td>
                  <td className="p-4 text-zinc-400">Every day</td>
                </tr>
                <tr className="border-b border-zinc-800">
                  <td className="p-4">Watch Ads</td>
                  <td className="p-4 text-green-400">Varies</td>
                  <td className="p-4 text-zinc-400">Anytime</td>
                </tr>
                <tr>
                  <td className="p-4">Sign Up Bonus</td>
                  <td className="p-4 text-green-400">+5</td>
                  <td className="p-4 text-zinc-400">One time</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 className="text-2xl font-bold text-white mt-10 mb-4">Frequently Asked Questions</h2>

          <div className="space-y-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <p className="font-semibold text-white mb-2">Q: Do credits expire?</p>
              <p className="text-zinc-400 text-sm">A: No! Your credits don't expire. Use them whenever you want.</p>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <p className="font-semibold text-white mb-2">Q: Can I get unlimited credits?</p>
              <p className="text-zinc-400 text-sm">A: Yes! By watching ads regularly, you can earn as many credits as you need.</p>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <p className="font-semibold text-white mb-2">Q: Is there any hidden charge?</p>
              <p className="text-zinc-400 text-sm">A: Absolutely not! EditX.AI is 100% free. No credit card required.</p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mt-10">
            <p className="text-center text-zinc-400">
              🚀 Start creating now at{" "}
              <a href="/" className="text-blue-400 hover:underline">EditX.AI</a> - your daily 5 free credits are waiting!
            </p>
          </div>
        </div>
      </article>
      <Footer />
    </main>
  );
}