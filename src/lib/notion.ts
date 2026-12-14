import { z } from "zod"

const API_URL = "https://api.notion.com/v1"
const API_VERSION = "2025-09-03"

const richTextSchema = z.array(
  z.object({
    plain_text: z.string(),
    href: z.string().nullish(),
    annotations: z.object({ bold: z.boolean(), code: z.boolean() }).partial(),
  })
)

export type NotionRichText = z.infer<typeof richTextSchema>

const propertySchema = z.union([
  z.object({ type: z.literal("title"), title: richTextSchema }),
  z.object({ type: z.literal("rich_text"), rich_text: richTextSchema }),
  z.object({ type: z.literal("number"), number: z.number().nullable() }),
  z.object({ type: z.literal("checkbox"), checkbox: z.boolean() }),
  z.object({ type: z.literal("url"), url: z.string().nullable() }),
  z.object({
    type: z.literal("select"),
    select: z.object({ name: z.string() }).nullable(),
  }),
  z.object({
    type: z.literal("multi_select"),
    multi_select: z.array(z.object({ name: z.string() })),
  }),
  // Any other kind of column is ignored, so adding one can't break the site.
  z.object({ type: z.string() }).transform(() => null),
])

const querySchema = z.object({
  results: z.array(z.object({ properties: z.record(z.string(), z.unknown()) })),
  has_more: z.boolean(),
  next_cursor: z.string().nullable(),
})

export type NotionValue = string | number | boolean | string[] | null
export type NotionRow = Record<string, NotionValue>

/**
 * Every row of a table, as plain values. Throws if Notion can't be read. Text
 * loses its formatting, except in the columns named in `markdownColumns`.
 */
export async function queryNotion(
  token: string,
  dataSourceId: string,
  markdownColumns: string[]
): Promise<NotionRow[]> {
  const rows: NotionRow[] = []
  let cursor: string | null = null

  do {
    const response: Response = await fetch(
      `${API_URL}/data_sources/${dataSourceId}/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "Notion-Version": API_VERSION,
        },
        body: JSON.stringify({
          page_size: 100,
          ...(cursor && { start_cursor: cursor }),
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      }
    )
    if (!response.ok) throw new Error(`Notion: ${response.status}`)

    const page = querySchema.parse(await response.json())
    for (const { properties } of page.results) {
      rows.push(
        Object.fromEntries(
          Object.entries(properties).map(([name, value]) => [
            name,
            toValue(value, markdownColumns.includes(name)),
          ])
        )
      )
    }
    cursor = page.has_more ? page.next_cursor : null
  } while (cursor)

  return rows
}

export function toValue(property: unknown, isMarkdown = false): NotionValue {
  const toText = isMarkdown ? richTextToMarkdown : richTextToPlain
  const value = propertySchema.parse(property)
  if (!value) return null
  switch (value.type) {
    case "title":
      return toText(value.title)
    case "rich_text":
      return toText(value.rich_text)
    case "number":
      return value.number
    case "checkbox":
      return value.checkbox
    case "url":
      return value.url
    case "select":
      return value.select?.name ?? null
    case "multi_select":
      return value.multi_select.map(({ name }) => name)
  }
}

function richTextToPlain(richText: NotionRichText): string {
  return richText
    .map(({ plain_text }) => plain_text)
    .join("")
    .trim()
}

/** Notion links whatever looks like a domain, such as the "B.Tech" degree. */
function isAutoLink(text: string, href: string) {
  return (
    href.toLowerCase().replace(/\/$/, "") === `http://${text}`.toLowerCase()
  )
}

export function richTextToMarkdown(richText: NotionRichText): string {
  return richText
    .map(({ plain_text, href, annotations }) => {
      // Markers don't work next to a space, so spaces stay outside of them.
      const text = plain_text.trim()
      if (!text) return plain_text
      let markdown = text
      if (annotations.code) markdown = `\`${markdown}\``
      if (annotations.bold) markdown = `**${markdown}**`
      if (href && !isAutoLink(text, href)) markdown = `[${markdown}](${href})`
      return plain_text.replace(text, () => markdown)
    })
    .join("")
    .trim()
}
