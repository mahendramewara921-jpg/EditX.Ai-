import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PricingCards from "@/components/PricingCards";

export default function PricingPage() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <section className="max-w-4xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-4 text-center">Pricing</h1>
        <p className="text-zinc-400 text-center mb-12 max-w-2xl mx-auto">
          EditX.AI bilkul FREE hai! Koi hidden charges nahi, koi credit card nahi.
        </p>

        <PricingCards />

        <div className="mt-16 bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8">
          <h2 className="text-2xl font-bold mb-6">❓ Credits ke baare mein jaankari</h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-3">🎁 Free Plan - Rozana 5 Credits</h3>
              <ul className="space-y-2 text-zinc-400">
                <li>✅ Har din 5 free credits milte hain</li>
                <li>✅ Har image = 1 credit</li>
                <li>✅ Credits har din reset hote hain</li>
                <li>✅ Koi signup nahi chahiye</li>
              </ul>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-3">📺 Ads dekh kar extra credits</h3>
              <ul className="space-y-2 text-zinc-400">
                <li>✅ 5 credits khatam? Chinta mat karo!</li>
                <li>✅ "Watch Ad for Credits" button click karein</li>
                <li>✅ Ad dekhein aur extra credits paayein</li>
                <li>✅ Jitni baar chahein dekh sakte hain</li>
              </ul>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-3">🔑 Sign Up Bonus - +5 Credits</h3>
              <ul className="space-y-2 text-zinc-400">
                <li>✅ Sign up / Login karein</li>
                <li>✅ Turant +5 extra bonus credits milein</li>
                <li>✅ Total = 5 (daily) + 5 (bonus) = 10 credits!</li>
                <li>✅ Apni images save rahein</li>
              </ul>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-lg font-semibold mb-3">💡 Extra Tips</h3>
              <ul className="space-y-2 text-zinc-400">
                <li>✅ Credits kabhi expire nahi hote</li>
                <li>✅ Koi hidden charges nahi</li>
                <li>✅ No watermark on images</li>
                <li>✅ Support: aieditx53@gmail.com</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-800/30 rounded-2xl p-6 text-center">
            <p className="text-lg font-medium text-purple-200">
              ⚡ Har din 5 free images + ads dekh kar unlimited credits!
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}