import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-400 text-sm">

        <p>
          © 2026 EditX.AI
        </p>

        <div className="flex gap-5">
          <Link href="/">Home</Link>
          <Link href="/chat">Chat</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/about">About</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
        </div>

      </div>
    </footer>
  );
}
