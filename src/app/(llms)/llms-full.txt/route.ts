import { SITE_INFO } from "@/config/site"
import { markdownResponse } from "@/lib/markdown-response"
import { getBlogPosts } from "@/features/doc/data/documents"
import { getLLMText } from "@/features/doc/lib/get-llm-text"
import { USER } from "@/features/portfolio/data/user"

export const revalidate = false
export const dynamic = "force-static"

/** Every post in full, for agents that would rather fetch once. */
export async function GET() {
  const posts = await Promise.all(
    getBlogPosts().map(
      async (post) =>
        `${await getLLMText(post)}\n\nSource: ${SITE_INFO.url}/blog/${post.slug}`
    )
  )

  return markdownResponse(
    [
      `# ${USER.displayName}\n\n> ${SITE_INFO.description}`,
      USER.about.trim(),
      ...posts,
    ].join("\n\n---\n\n")
  )
}
