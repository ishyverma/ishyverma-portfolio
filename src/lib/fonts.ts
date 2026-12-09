import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google"
import localFont from "next/font/local"
import { GeistPixelSquare } from "geist/font/pixel/square"

import { cn } from "@/lib/utils"

const fontSans = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument-sans",
})

const fontDisplay = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
})

const fontHandwritten = localFont({
  src: "../assets/fonts/Caveat-Regular.woff2",
  // Small print: not worth competing with the headline.
  preload: false,
  weight: "400",
  display: "swap",
  variable: "--font-handwritten",
})

const fontMono = localFont({
  src: "../assets/fonts/PaperMono.woff2",
  preload: false,
  display: "swap",
  variable: "--font-mono",
})

export const fontVariables = cn(
  fontSans.variable,
  fontDisplay.variable,
  fontMono.variable,
  fontHandwritten.variable,
  GeistPixelSquare.variable,
  "[--font-sans:var(--font-instrument-sans)]",
  "[--font-display:var(--font-bricolage)]",
  "[--font-pixel:var(--font-geist-pixel-square)]",
  "[--font-serif:ui-serif,Georgia,serif]"
)
