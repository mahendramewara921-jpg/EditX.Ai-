import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <section className="max-w-3xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-6">Contact Us</h1>
        <p className="text-zinc-400 mb-8">
          Have questions or feedback? We'd love to hear from you.
        </p>

        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 grid gap-5">
          <input
            type="text"
            placeholder="Your Name"
            className="bg-black border border-zinc-700 rounded-xl px-4 py-3 outline-none text-white placeholder:text-zinc-600"
          />
          <input
            type="email"
            placeholder="Your Email"
            className="bg-black border border-zinc-700 rounded-xl px-4 py-3 outline-none text-white placeholder:text-zinc-600"
          />
          <textarea
            placeholder="Your Message"
            className="bg-black border border-zinc-700 rounded-xl px-4 py-3 outline-none min-h-[150px] resize-none text-white placeholder:text-zinc-600"
          />
          <button className="bg-white text-black rounded-xl py-3 font-semibold hover:bg-zinc-200 transition">
            Send Message
          </button>

          <div className="border-t border-zinc-800 pt-6 mt-4 text-center">
            <p className="text-zinc-400 mb-2">Or email us directly:</p>
            <a
              href="mailto:aieditx53@gmail.com"
              className="text-blue-400 hover:text-blue-300 text-lg font-semibold underline underline-offset-2"
            >
              aieditx53@gmail.com
            </a>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}