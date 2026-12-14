# Shyam Verma — portfolio

Backend and AI engineer. Personal portfolio and blog.

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui, Base UI, Motion and MDX.

## Run locally

Requires Node.js 22+ and pnpm.

```bash
corepack enable           # gives you pnpm
pnpm install
cp .env.example .env.local
pnpm dev                  # http://localhost:3000
```

## Where to edit things

Projects, open source, experience and education come from the "Portfolio CMS"
page in Notion when `NOTION_TOKEN` is set, and an edit shows up in about 5
minutes. Their files below are only used without it. Open source counts and
dates always come from GitHub, along with any repository not listed.

| What                                      | File                                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------------------- |
| Name, bio, taglines, about, email, avatar | `src/features/portfolio/data/user.ts`                                                         |
| Social links                              | `src/features/portfolio/data/social-links.ts`                                                 |
| Experience                                | `src/features/portfolio/data/experiences.tsx`                                                 |
| Projects                                  | `src/features/portfolio/data/projects.tsx`                                                    |
| Open source                               | `src/features/portfolio/data/open-source.tsx`                                                 |
| Education                                 | `src/features/portfolio/data/education.ts`                                                    |
| Tech stack                                | `src/features/portfolio/data/tech-stack.tsx`                                                  |
| Blog posts                                | `src/features/doc/content/blog/*.mdx`                                                         |
| Site URL, nav                             | `src/config/site.ts` and `NEXT_PUBLIC_APP_URL`                                                |
| "SV" mark (header, hero, favicon)         | `src/components/brand-mark.tsx`, `src/features/portfolio/components/brand-mark-isometric.tsx` |
| Footer logotype                           | `src/components/brand-wordmark.tsx`                                                           |

Email is stored base64-encoded so scrapers don't pick it up:
`echo -n "you@example.com" | base64`.

## Scripts

```bash
pnpm dev            # dev server
pnpm build          # production build
pnpm start          # serve the production build
pnpm lint           # ESLint
pnpm format:write   # Prettier
pnpm test:run       # Vitest
pnpm check-types    # TypeScript (run after a build)
```

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com/new). Set
`NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_GITHUB_CONTRIBUTIONS_API_URL` in the
project's environment variables.
