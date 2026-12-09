import { format } from "date-fns"
import { remarkHeading } from "fumadocs-core/mdx-plugins/remark-heading"
import { remark } from "remark"
import remarkGfm from "remark-gfm"
import remarkMdx from "remark-mdx"

import type { Doc } from "@/features/doc/types/document"

const processor = remark().use(remarkMdx).use(remarkGfm).use(remarkHeading)

export async function getLLMText(doc: Doc) {
  const processed = await processor.process({
    value: doc.content,
  })

  const summary = doc.metadata.summary
    ? `\n## In short\n\n${doc.metadata.summary.map((point) => `- ${point}`).join("\n")}\n`
    : ""
  const faq = doc.metadata.faq
    ? `## Questions\n\n${doc.metadata.faq.map(({ question, answer }) => `### ${question}\n\n${answer}\n`).join("\n")}`
    : ""

  return `# ${doc.metadata.title}

${doc.metadata.description}
${summary}
${processed.value}
${faq}
Last updated on ${format(new Date(doc.metadata.updatedAt), "MMMM d, yyyy")}`
}
