import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroSection from "@/components/HeroSection";
import GeneratorForm from "@/components/GeneratorForm";
import AdBanner from "@/components/AdBanner";

export default function Home() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <HeroSection />

      <section className="relative z-10 max-w-3xl mx-auto px-4 pb-8 md:pb-28">
        <GeneratorForm />
        <AdBanner placement="sticky" />
      </section>

      <Footer />
    </main>
  );
}
