import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "EditX.AI – Free AI Image Generator | Anime, 3D, Cyberpunk Art",
  description:
    "Generate stunning AI images for free with EditX.AI. Create Anime, 3D, Cyberpunk, Realistic & Watercolor art instantly. No signup needed. 5 free images daily. Fast AI image generator online.",
  keywords: [
    "AI image generator",
    "free AI image generator",
    "text to image AI",
    "anime AI art generator",
    "AI art generator online",
    "stable diffusion online",
    "AI image generator free no signup",
    "cyberpunk AI art",
    "3D AI image generator",
    "EditX AI",
    "best AI image generator 2025",
    "AI meme generator",
    "free image generator from text",
  ],
  authors: [{ name: "EditX.AI", url: "https://editx.ai" }],
  creator: "EditX.AI",
  publisher: "EditX.AI",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://editx.ai",
    siteName: "EditX.AI",
    title: "EditX.AI – Free AI Image Generator | Anime, 3D, Cyberpunk Art",
    description:
      "Generate stunning AI images for free. Anime, 3D, Cyberpunk styles. 5 free credits daily. No signup required.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "EditX.AI – Free AI Image Generator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EditX.AI – Free AI Image Generator",
    description:
      "Generate stunning AI images for free. Anime, 3D, Cyberpunk styles. 5 free credits daily.",
    images: ["/og-image.png"],
    creator: "@editxai",
  },
  alternates: {
    canonical: "https://editx.ai",
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#000000" />
        <meta name="google-site-verification" content="your_google_verification_code" />
        <link rel="canonical" href="https://editx.ai" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "EditX.AI",
              url: "https://editx.ai",
              description:
                "Free AI Image Generator — Create Anime, 3D, Cyberpunk, Realistic AI art instantly.",
              applicationCategory: "MultimediaApplication",
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "USD",
              },
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: "4.9",
                reviewCount: "1200",
              },
            }),
          }}
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
