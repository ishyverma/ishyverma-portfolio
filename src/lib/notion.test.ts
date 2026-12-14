import { describe, expect, it } from "vitest"

import { richTextToMarkdown, toValue } from "./notion"

describe("richTextToMarkdown", () => {
  it("keeps line breaks, links and bold text", () => {
    expect(
      richTextToMarkdown([
        { plain_text: "An app. / ", href: null, annotations: {} },
        { plain_text: "Source", href: "https://a.dev", annotations: {} },
        { plain_text: "\n- Is ", href: null, annotations: {} },
        { plain_text: "fast ", href: null, annotations: { bold: true } },
        { plain_text: "now", href: null, annotations: {} },
      ])
    ).toBe("An app. / [Source](https://a.dev)\n- Is **fast** now")
  })
})

describe("toValue", () => {
  it("reads the kinds of column the site uses", () => {
    expect(toValue({ type: "checkbox", checkbox: true })).toBe(true)
    expect(toValue({ type: "select", select: null })).toBeNull()
    expect(
      toValue({ type: "multi_select", multi_select: [{ name: "Swift" }] })
    ).toEqual(["Swift"])
  })

  it("undoes the links Notion adds by itself", () => {
    const video = [
      { plain_text: "/videos/", href: null, annotations: {} },
      { plain_text: "perch.mp", href: "http://perch.mp/", annotations: {} },
      { plain_text: "4", href: null, annotations: {} },
    ]
    const property = { type: "rich_text", rich_text: video }
    expect(toValue(property)).toBe("/videos/perch.mp4")
    expect(toValue(property, true)).toBe("/videos/perch.mp4")
  })

  it("ignores other kinds of column", () => {
    expect(toValue({ type: "people", people: [] })).toBeNull()
  })
})
