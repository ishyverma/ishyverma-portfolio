"use client"

import { copyText } from "@/utils/copy"
import { decodeEmail } from "@/utils/string"
import { ArrowUpRightIcon } from "lucide-react"

import { useIsClient } from "@/hooks/use-is-client"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export function HeroContactButton({ emailB64 }: { emailB64: string }) {
  // Keeps the address out of the served HTML.
  const isClient = useIsClient()

  // The link alone does nothing for anyone without a mail app.
  const onClick = async () => {
    const email = decodeEmail(emailB64)
    // Copying can wait on a permission prompt; the message shouldn't.
    const copied = await Promise.race([
      copyText(email),
      new Promise<false>((resolve) => setTimeout(resolve, 400, false)),
    ])
    toast.add({
      type: copied ? "success" : "info",
      title: copied ? "Email copied" : "Email me at",
      description: email,
      actionProps: {
        children: "Open Gmail",
        onClick: () => {
          window.open(
            `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(email)}`,
            "_blank",
            "noopener"
          )
        },
      },
    })
  }

  return (
    <Button
      nativeButton={false}
      // The same 6px around the icon on three sides, and more after the text.
      className="group h-12 gap-3 p-1.5 pr-5 font-mono font-semibold tracking-wide uppercase"
      onClick={onClick}
      render={
        <a href={isClient ? `mailto:${decodeEmail(emailB64)}` : undefined} />
      }
    >
      <span className="flex size-9 items-center justify-center rounded-full bg-white/20">
        <ArrowUpRightIcon className="size-4.5 transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
      Contact me
    </Button>
  )
}
