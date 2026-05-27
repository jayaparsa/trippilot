import type { Metadata } from "next"
import { Cormorant_Garamond, Lora } from "next/font/google"
import "./globals.css"

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
})

const lora = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
})

export const metadata: Metadata = {
  title: "AgentOso — Your Personal Trip Planner",
  description: "Tell us where you're headed and your personal trip assistant will build your ideal itinerary.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${lora.variable} h-full`}>
      <body className="min-h-full bg-white antialiased">{children}</body>
    </html>
  )
}
