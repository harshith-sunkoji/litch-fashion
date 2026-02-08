import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "react-hot-toast"
import "./globals.css"
import DisableInspect from "./disable-inspect"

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
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/32.png", type: "image/png" },
      { url: "/512.png", type: "image/png" },
    ],
    apple: [{ url: "/180.png", sizes: "180x180", type: "image/png" }],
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
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="font-sans bg-neutral-50 text-neutral-900 overflow-x-hidden">
      {/* <DisableInspect /> */}
        {children}
          <Toaster
          position="top-right"
          reverseOrder={false}
        />
        </body>
    </html>
  )
}