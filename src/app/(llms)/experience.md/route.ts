import { markdownResponse } from "@/lib/markdown-response"
import { getExperiences } from "@/features/portfolio/data/content"

export const revalidate = 300
export const dynamic = "force-static"

export async function GET() {
  const items = await getExperiences()

  return markdownResponse(`# Experience

${items
  .map((item) =>
    item.positions
      .map((position) => {
        const skills =
          position.skills?.map((skill) => skill).join(", ") || "N/A"
        return `## ${position.title} | ${item.companyName}\n\nDuration: ${position.employmentPeriod.start} - ${position.employmentPeriod.end || "Present"}\n\nSkills: ${skills}\n\n${position.description?.trim()}`
      })
      .join("\n\n")
  )
  .join("\n\n")}
`)
}
