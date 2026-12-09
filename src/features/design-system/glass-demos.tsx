"use client"

import { useState } from "react"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  ArrowUpRightIcon,
  BoldIcon,
  CopyIcon,
  ItalicIcon,
  MoonIcon,
  PlusIcon,
  ShareIcon,
  StarIcon,
  SunIcon,
  Volume1Icon,
  Volume2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { GlassActions } from "@/components/glass/glass-actions"
import { GlassField } from "@/components/glass/glass-field"
import { GlassMenu } from "@/components/glass/glass-menu"
import { GlassSegmented } from "@/components/glass/glass-segmented"
import { GlassSlider } from "@/components/glass/glass-slider"
import { GlassSwitch } from "@/components/glass/glass-switch"
import { GlassToolbar } from "@/components/glass/glass-toolbar"

/** The real controls, not pictures of them. */
export function GlassDemos() {
  const [volume, setVolume] = useState(60)

  return (
    <div className="grid gap-(--u) sm:grid-cols-2">
      <Demo name="Button" className="sm:col-span-2">
        <Button className="group h-12 gap-3 p-1.5 pr-5 font-mono font-semibold tracking-wide uppercase">
          <span className="flex size-9 items-center justify-center rounded-full bg-white/20">
            <ArrowUpRightIcon className="size-4.5 transition-transform duration-200 ease-out-strong group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
          Primary
        </Button>
        <Button variant="outline">Glass</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button variant="outline" disabled>
          Disabled
        </Button>
        <Button variant="outline" size="icon" aria-label="Favorite">
          <StarIcon />
        </Button>
      </Demo>

      <Demo name="Menu">
        <GlassMenu>
          <GlassMenu.Trigger>
            <span className="px-4">Open menu</span>
          </GlassMenu.Trigger>
          <GlassMenu.Popup aria-label="Example menu">
            <GlassMenu.Item>
              <CopyIcon className="size-4" />
              Copy
            </GlassMenu.Item>
            <GlassMenu.Item>
              <ShareIcon className="size-4" />
              Share
            </GlassMenu.Item>
            <GlassMenu.Separator />
            <GlassMenu.Item>
              <StarIcon className="size-4" />
              Favorite
            </GlassMenu.Item>
          </GlassMenu.Popup>
        </GlassMenu>
      </Demo>

      <Demo name="Toast">
        <Button
          variant="outline"
          onClick={() =>
            toast.add({
              type: "success",
              title: "Saved",
              description: "Swipe it away, or let it go.",
            })
          }
        >
          Show a toast
        </Button>
      </Demo>

      <Demo name="Segmented">
        <GlassSegmented aria-label="Alignment" defaultValue="left">
          <GlassSegmented.Item value="left" aria-label="Left">
            <AlignLeftIcon className="size-4" />
          </GlassSegmented.Item>
          <GlassSegmented.Item value="center" aria-label="Center">
            <AlignCenterIcon className="size-4" />
          </GlassSegmented.Item>
          <GlassSegmented.Item value="right" aria-label="Right">
            <AlignRightIcon className="size-4" />
          </GlassSegmented.Item>
        </GlassSegmented>
      </Demo>

      <Demo name="Switch">
        <GlassSwitch aria-label="Example switch" defaultChecked />
      </Demo>

      <Demo name="Slider">
        <GlassSlider
          className="w-full"
          aria-label="Brightness"
          accent="var(--primary)"
          defaultValue={70}
          start={<MoonIcon className="size-4" />}
          end={<SunIcon className="size-4" />}
        />
      </Demo>

      <Demo name="Slider tile">
        <GlassSlider
          variant="tile"
          aria-label="Volume"
          value={volume}
          onValueChange={setVolume}
          icon={
            volume < 50 ? (
              <Volume1Icon className="size-6" />
            ) : (
              <Volume2Icon className="size-6" />
            )
          }
        />
      </Demo>

      <Demo name="Toolbar">
        <GlassToolbar aria-label="Formatting">
          <GlassToolbar.Button aria-label="Bold" size="sm">
            <BoldIcon className="size-4" />
          </GlassToolbar.Button>
          <GlassToolbar.Button aria-label="Italic" size="sm">
            <ItalicIcon className="size-4" />
          </GlassToolbar.Button>
          <GlassToolbar.Separator />
          <GlassToolbar.Button aria-label="Share" size="sm">
            <ShareIcon className="size-4" />
          </GlassToolbar.Button>
        </GlassToolbar>
      </Demo>

      <Demo name="Actions">
        <GlassActions>
          <GlassActions.Trigger label="More actions">
            <PlusIcon className="size-5" />
          </GlassActions.Trigger>
          <GlassActions.Action label="Copy" closeOnClick>
            <CopyIcon className="size-5" />
          </GlassActions.Action>
          <GlassActions.Action label="Share" closeOnClick>
            <ShareIcon className="size-5" />
          </GlassActions.Action>
          <GlassActions.Action label="Favorite" closeOnClick>
            <StarIcon className="size-5" />
          </GlassActions.Action>
        </GlassActions>
      </Demo>

      <Demo name="Field" className="sm:col-span-2">
        <GlassField className="w-full">
          <GlassField.Input
            aria-label="Example field"
            placeholder="Write something"
          />
        </GlassField>
      </Demo>
    </div>
  )
}

function Demo({
  name,
  className,
  children,
}: {
  name: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <h3 className="mb-2 text-sm/(--u) font-medium">{name}</h3>
      <div className="flex min-h-12 flex-wrap items-center gap-3">
        {children}
      </div>
    </div>
  )
}
