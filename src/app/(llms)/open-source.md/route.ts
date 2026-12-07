import { markdownResponse } from "@/lib/markdown-response"
import { OPEN_SOURCE } from "@/features/portfolio/data/open-source"

const content = `# Open Source

${OPEN_SOURCE.map((item) => {
  const skills = `\n\nSkills: ${item.skills.join(", ")}`
  const description = item.description ? `\n\n${item.description.trim()}` : ""
  return `## ${item.title}\n\nPull requests: ${item.link}${skills}${description}`
}).join("\n\n")}
`

export const revalidate = false
export const dynamic = "force-static"

export async function GET() {
  return markdownResponse(content)
}
