import { SITE_INFO } from "@/config/site"
import { markdownResponse } from "@/lib/markdown-response"
import { getBlogPosts } from "@/features/doc/data/documents"
import { USER } from "@/features/portfolio/data/user"

const allPosts = getBlogPosts()

const content = `# ${USER.displayName}

> ${SITE_INFO.description}

- [About](${SITE_INFO.url}/about.md): A quick intro to me, my tech stack, and how to connect.
- [Experience](${SITE_INFO.url}/experience.md): Internships and the roles I've taken on.
- [Projects](${SITE_INFO.url}/projects.md): Systems I've built, with stack and results.
- [Open Source](${SITE_INFO.url}/open-source.md): Merged contributions to open source projects.
- [Education](${SITE_INFO.url}/education.md): Where I study and what I focus on.
- [Blog](${SITE_INFO.url}/blog.md): Every blog post, newest first, with publish dates.
- [Everything](${SITE_INFO.url}/llms-full.txt): Every post in full, in one file.

## Blog

${allPosts.map((item) => `- [${item.metadata.title}](${SITE_INFO.url}/blog/${item.slug}.md): ${item.metadata.description}`).join("\n")}
`

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return markdownResponse(content, { negotiated: true })
}
