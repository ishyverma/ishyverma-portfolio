import { markdownResponse } from "@/lib/markdown-response"
import { getEducation } from "@/features/portfolio/data/content"

export const revalidate = 300
export const dynamic = "force-static"

export async function GET() {
  const items = await getEducation()

  return markdownResponse(`# Education

${items
  .map((item) => {
    const heading =
      [item.degree, item.fieldOfStudy].filter(Boolean).join(", ") || item.school
    const school = heading === item.school ? "" : ` | ${item.school}`
    const skills = item.skills?.length
      ? `\n\nSkills: ${item.skills.join(", ")}`
      : ""
    const description = item.description ? `\n\n${item.description.trim()}` : ""
    return `## ${heading}${school}\n\nDuration: ${item.period.start} - ${item.period.end || "Present"}${skills}${description}`
  })
  .join("\n\n")}
`)
}
