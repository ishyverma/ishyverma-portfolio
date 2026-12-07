import type { SocialProfile } from "@/features/portfolio/types/social-links"

/**
 * Keyed registry of social profiles. Icons are bound in
 * `social-link-icons.tsx` by the same key.
 */
export const SOCIAL = {
  github: {
    title: "GitHub",
    handle: "ishyverma",
    href: "https://github.com/ishyverma",
    sameAs: true,
  },
  linkedin: {
    title: "LinkedIn",
    handle: "ishyverma",
    href: "https://linkedin.com/in/ishyverma",
    sameAs: true,
  },
} satisfies Record<string, SocialProfile>

export type SocialName = keyof typeof SOCIAL

export type SocialLink = SocialProfile & { name: SocialName }

export const SOCIAL_LINKS: SocialLink[] = (
  Object.entries(SOCIAL) as [SocialName, SocialProfile][]
).map(([name, profile]) => ({ name, ...profile }))
