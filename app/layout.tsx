import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "react-hot-toast"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: "Litch Fashions - Style that moves with your mood",
  description: "Designed in India, crafted for everyday elegance—timeless clothing collections.",
  generator: "v0.app",
  alternates: {
    canonical: "https://litchfashions.com/",
  },
  openGraph: {
    siteName: "Litch Fashions",
    title: "Contemporary Clothing for Modern Living | Litch Fashions",
    description: "Designed in India, crafted for everyday elegance—timeless clothing collections.",
    type: "website",
    url: "https://litchfashions.com/",
    images: [
      {
        url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/opengraph-litch-fashions.jpg",
        alt: "Litch Fashions contemporary clothing — timeless styles, designed in India",
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contemporary Clothing for Modern Living | Litch Fashions",
    description: "Designed in India, crafted for everyday elegance—timeless clothing collections.",
    images: [
      {
        url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/opengraph-litch-fashions.jpg",
        alt: "Litch Fashions contemporary clothing — timeless styles, designed in India",
      },
    ],
    site: "@LitchFashions",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/32.png",
    apple: "/180.png",
  },  
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="font-sans bg-neutral-50 text-neutral-900 overflow-x-hidden">
        {children}
          <Toaster
          position="top-right"
          reverseOrder={false}
        />
        </body>
    </html>
  )
}