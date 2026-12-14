import { markdownResponse } from "@/lib/markdown-response"
import { getOpenSource } from "@/features/portfolio/data/content"

export const revalidate = 300
export const dynamic = "force-static"

export async function GET() {
  const items = await getOpenSource()

  return markdownResponse(`# Open Source

${items
  .map((item) => {
    const skills = `\n\nSkills: ${item.skills.join(", ")}`
    const description = item.description ? `\n\n${item.description.trim()}` : ""
    return `## ${item.title}\n\nPull requests: ${item.link}${skills}${description}`
  })
  .join("\n\n")}
`)
}
