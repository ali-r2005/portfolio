import Script from "next/script"
import type { Metadata } from "next"
import { Onest, Unbounded } from "next/font/google"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Navbar } from "@/components/layout/navbar"
import { Footer } from "@/components/layout/footer"
import { DreamBackground } from "@/components/dream/dream-background"
import "./globals.css"
import { GoogleAnalytics } from '@next/third-parties/google';

import { RevealObserver } from "@/components/layout/reveal-observer"
import { ThermalFilter } from "@/components/dream/thermal-filter"

// Display: Unbounded (wide, rounded, tour-poster feel). Body: Onest.
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
})

const onest = Onest({
  variable: "--font-body",
  subsets: ["latin"],
})

// Runs before paint: marks JS as on (enables scroll reveals) and decides
// whether the falling-asleep intro plays (home page, once per session).
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(location.pathname==='/'&&!sessionStorage.getItem('dreamt')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-intro','')}}catch(e){}})()`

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
      className={`${unbounded.variable} ${onest.variable} dark min-h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col bg-background text-foreground">
        <Script id="dream-boot" strategy="beforeInteractive">
          {bootScript}
        </Script>
        <TooltipProvider>
          <ThermalFilter />
          <DreamBackground />
          <Navbar />
          <GoogleAnalytics gaId="G-JPM5BQYX6D" />
          <main className="relative z-10 flex-1">
            {children}
          </main>
          <Footer />
          <RevealObserver />
        </TooltipProvider>
      </body>
    </html>
  )
}
