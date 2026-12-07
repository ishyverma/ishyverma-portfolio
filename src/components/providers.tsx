"use client"

import { ThemeProvider } from "next-themes"

import { Toaster } from "@/components/ui/toast"
import { KeyboardShortcuts } from "@/components/keyboard-shortcuts"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      enableSystem
      disableTransitionOnChange
      enableColorScheme
      storageKey="theme"
      defaultTheme="system"
      attribute="class"
    >
      {children}
      <KeyboardShortcuts />
      <Toaster />
    </ThemeProvider>
  )
}
