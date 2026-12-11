import type { Metadata, Route } from "next"

import type { NavItem } from "@/types/nav"
import { SOCIAL } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

export const SITE_INFO = {
  name: USER.displayName,
  url: process.env.NEXT_PUBLIC_APP_URL || "https://shyamverma.vercel.app",
  ogImage: USER.ogImage,
  ogVideo: USER.ogVideo,
  description:
    "Shyam Verma is a backend and AI engineer in Delhi, India. Builds durable execution, agent memory and AI infrastructure, and writes about how these systems work.",
  keywords: USER.keywords,
}

// Metadata merges shallowly, so a page's openGraph must spread this to keep it.
export const SITE_OPEN_GRAPH = {
  siteName: SITE_INFO.name,
  url: "/",
  type: "profile",
  locale: "en_US",
  firstName: USER.firstName,
  lastName: USER.lastName,
  username: USER.username,
  gender: USER.gender,
  images: [
    {
      url: SITE_INFO.ogImage,
      width: 1200,
      height: 630,
      alt: SITE_INFO.name,
    },
  ],
} satisfies Metadata["openGraph"]

export const META_THEME_COLORS = {
  light: "#6c9fec",
  dark: "#0f2148",
}

export const MAIN_NAV: NavItem<Route>[] = [
  {
    title: "/blog",
    href: "/blog",
  },
  {
    title: "/design-system",
    href: "/design-system",
  },
]

export const MOBILE_NAV: NavItem<Route>[] = [
  {
    title: "/",
    href: "/",
  },
  {
    title: "/blog",
    href: "/blog",
  },
  // Shortened, so the whole bar fits on a phone.
  {
    title: "/design",
    href: "/design-system",
  },
]

export const X_HANDLE: string | undefined = undefined
export const GITHUB_USERNAME = SOCIAL.github.handle

export const UTM_PARAMS = {
  utm_source: "ishyverma",
}
