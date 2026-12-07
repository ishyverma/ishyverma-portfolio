export type Event = {
  name:
    | "copy_npm_command"
    | "copy_code_block"
    | "copy_install_prompt"
    | "copy_block_code"
    | "copy_email"
    | "play_name_pronunciation"
    | "open_command_menu"
    | "command_menu_search"
    | "command_menu_action"
    | "blog_search"
    | "toc_inline_toggle"
    | "toc_inline_item_click"
    | "toc_minimap_hover"
    | "toc_minimap_item_click"
    | "keyboard_shortcut_navigate"
    | "block_viewer_tab_change"
    | "block_viewer_resize"
    | "block_viewer_open_preview"
    | "block_viewer_refresh_preview"
    | "block_viewer_theme_change"
    | "doc_sponsor_click"
    | "carbon_ads_close"
    | "doc_feedback"
    | "bookmark_click"
  properties?: Record<string, string | number | boolean | null>
}

const isEnabled =
  process.env.NODE_ENV === "production" &&
  Boolean(process.env.NEXT_PUBLIC_OPENPANEL_CLIENT_ID)

const load = () => import("./openpanel")

// Counts page views too, so it can't wait for the first event.
if (isEnabled && typeof window !== "undefined") {
  setTimeout(load, 2000)
}

export function trackEvent({ name, properties }: Event) {
  if (!isEnabled) return
  void load().then(({ op }) => op.track(name, properties))
}
