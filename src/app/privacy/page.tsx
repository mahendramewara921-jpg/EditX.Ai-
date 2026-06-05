import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function PrivacyPage() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <section className="max-w-3xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-6">Privacy Policy</h1>

        <div className="text-zinc-400 leading-relaxed space-y-6">
          <div>
            <h2 className="text-white text-xl font-semibold mb-2">Data We Collect</h2>
            <p>We collect your IP address solely to enforce the daily free credit limit (5 images per day). No personal data is stored.</p>
          </div>
          <div>
            <h2 className="text-white text-xl font-semibold mb-2">Cookies & Ads</h2>
            <p>We use Google AdSense to display ads. Google may use cookies to serve personalized ads based on your browsing history.</p>
          </div>
          <div>
            <h2 className="text-white text-xl font-semibold mb-2">Third-Party Services</h2>
            <p>We use external AI services only to generate images safely and privately. Your prompts are processed by the services needed to create the final image.</p>
          </div>
          <div>
            <h2 className="text-white text-xl font-semibold mb-2">Contact</h2>
            <p>For any privacy concerns, please contact us via our Contact page.</p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
