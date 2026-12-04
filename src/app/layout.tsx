import type { Metadata } from "next"
import { Geist, Geist_Mono, Jost, Syncopate } from "next/font/google"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { DreamBackground } from "@/components/dream/dream-background"
import "./globals.css"
import { GoogleAnalytics } from '@next/third-parties/google';

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

// Dreamscape display fonts: thin elegant caps and a wide, clean sans.
const jost = Jost({
  variable: "--font-thin",
  subsets: ["latin"],
  weight: ["200", "300", "400"],
})

const syncopate = Syncopate({
  variable: "--font-wide",
  subsets: ["latin"],
  weight: ["400", "700"],
})

import { BASE_URL } from "@/lib/constants"

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Ali Rami — Full-Stack & Business Automation",
    template: "%s | Ali Rami",
  },
  description: "Full-Stack Developer & Business Automation Specialist portfolio showcasing web development projects, technical experience, and insights.",
  openGraph: {
    title: "Ali Rami — Full-Stack & Business Automation",
    description: "Full-Stack Developer & Business Automation Specialist portfolio showcasing web development projects, technical experience, and insights.",
    url: BASE_URL,
    siteName: "Ali Rami Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Ali Rami — Full-Stack & Business Automation",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ali Rami — Full-Stack & Business Automation",
    description: "Full-Stack Developer & Business Automation Specialist portfolio showcasing web development projects, technical experience, and insights.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jost.variable} ${syncopate.variable} dark min-h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <TooltipProvider>
          <DreamBackground />
          <Navbar />
          <GoogleAnalytics gaId="G-JPM5BQYX6D" />
          <main className="relative z-10 flex-1">
            {children}
          </main>
          <Footer />
        </TooltipProvider>
      </body>
    </html>
  )
}
