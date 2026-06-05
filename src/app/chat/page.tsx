import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatInterface from "@/components/ChatInterface";

export default function ChatPage() {
  return (
    <main className="bg-black text-white min-h-screen">
      <Navbar />
      <ChatInterface />
      <Footer />
    </main>
  );
}