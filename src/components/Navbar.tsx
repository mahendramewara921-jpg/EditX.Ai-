import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="border-b border-zinc-800 sticky top-0 z-50 bg-black md:bg-black/80 md:backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">

        <Link href="/" className="text-xl font-bold tracking-tight">
          EditX<span className="text-zinc-400">.AI</span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5 text-zinc-400 text-sm">
          <Link href="/" className="hover:text-white transition">Home</Link>
          <Link href="/chat" className="hover:text-white transition">Chat</Link>
          <Link href="/about" className="hover:text-white transition">About</Link>
          <Link href="/blog" className="hover:text-white transition">Blog</Link>
          <Link href="/pricing" className="hover:text-white transition">Pricing</Link>
          <Link href="/contact" className="hover:text-white transition">Contact</Link>
        </div>

      </div>
    </nav>
  );
}