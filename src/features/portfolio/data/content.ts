import "server-only"

import { unstable_cache } from "next/cache"

import { GITHUB_USERNAME, SITE_INFO } from "@/config/site"
import { queryNotion, type NotionRow } from "@/lib/notion"

import { mergeOpenSource } from "../lib/open-source"
import type { Education } from "../types/education"
import type { Experience } from "../types/experiences"
import type { OpenSourceEntry } from "../types/open-source"
import type { Project } from "../types/projects"
import { EDUCATION } from "./education"
import { EXPERIENCES } from "./experiences"
import { getMergedContributions } from "./github-merged"
import { getIcon } from "./icons"
import { OPEN_SOURCE } from "./open-source"
import { PROJECTS } from "./projects"

/** The tables of the "Portfolio CMS" page in Notion. */
const TABLES = {
  projects: "43656705-b6e5-8128-b64f-000bde59ea24",
  openSource: "43656705-b6e5-81f8-93c9-000b3391e623",
  experience: "43656705-b6e5-81b8-a7c3-000baa678547",
  education: "43656705-b6e5-817a-8d6c-000b38c88e5d",
}

export async function getProjects(): Promise<Project[]> {
  const rows = await getRows("projects")
  if (!rows) return PROJECTS
  return rows.filter(isPublished).map((row) => ({
    id: slugify(text(row["Name"])),
    title: text(row["Name"]),
    period: getPeriod(row),
    link: text(row["Link"]),
    skills: list(row["Skills"]),
    description: text(row["Description"]),
    video: text(row["Video"]) || undefined,
    icon: getIcon(text(row["Icon"])),
    isExpanded: row["Expanded"] === true,
  }))
}

export async function getOpenSource(): Promise<Project[]> {
  const rows = await getRows("openSource")
  const entries: OpenSourceEntry[] = rows
    ? rows
        .filter((row) => text(row["Repository"]))
        .map((row) => {
          const repo = text(row["Repository"])
          return {
            title: text(row["Name"]),
            repo,
            skills: list(row["Skills"]),
            description: text(row["Description"]),
            icon: getIcon(text(row["Icon"])),
            isExpanded: row["Expanded"] === true,
            isHidden: !isPublished(row),
            fallback: OPEN_SOURCE.find((entry) => entry.repo === repo)
              ?.fallback,
          }
        })
    : OPEN_SOURCE

  return mergeOpenSource(
    entries,
    await getMergedContributions(entries.map(({ repo }) => repo)),
    GITHUB_USERNAME
  )
}

export async function getExperiences(): Promise<Experience[]> {
  const rows = await getRows("experience")
  if (!rows) return EXPERIENCES

  // A row is a position; those at the same company are shown together.
  const companies = Map.groupBy(rows.filter(isPublished), (row) =>
    text(row["Company"])
  )
  return [...companies].map(([companyName, positions]) => ({
    id: slugify(companyName),
    companyName,
    companyWebsite: text(positions[0]["Company website"]) || undefined,
    location: text(positions[0]["Location"]) || undefined,
    locationType: (text(positions[0]["Location type"]) ||
      undefined) as Experience["locationType"],
    positions: positions.map((row, index) => ({
      id: String(index + 1),
      title: text(row["Title"]),
      employmentPeriod: getPeriod(row),
      employmentType: text(row["Employment type"]) || undefined,
      icon: getIcon(text(row["Icon"])),
      description: text(row["Description"]),
      skills: list(row["Skills"]),
      isExpanded: row["Expanded"] === true,
    })),
  }))
}

export async function getEducation(): Promise<Education[]> {
  const rows = await getRows("education")
  if (!rows) return EDUCATION
  return rows.filter(isPublished).map((row) => ({
    id: slugify(text(row["School"])),
    school: text(row["School"]),
    degree: text(row["Degree"]) || undefined,
    fieldOfStudy: text(row["Field of study"]) || undefined,
    period: getPeriod(row),
    description: text(row["Description"]),
    skills: list(row["Skills"]),
    isExpanded: row["Expanded"] === true,
  }))
}

/**
 * Null when Notion isn't connected or can't be read for the first time, and
 * the data files are used instead. After that the last good copy is kept.
 */
async function getRows(table: keyof typeof TABLES) {
  if (!process.env.NOTION_TOKEN) return null
  try {
    return await getCachedRows(TABLES[table])
  } catch (error) {
    console.error(`The ${table} table is unavailable`, error)
    return null
  }
}

const getCachedRows = unstable_cache(
  async (dataSourceId: string) => {
    const rows = await queryNotion(
      process.env.NOTION_TOKEN ?? "",
      dataSourceId,
      ["Description"]
    )
    return rows.sort((a, b) => order(a) - order(b))
  },
  ["notion", "v2"],
  { revalidate: 300 }
)

function order(row: NotionRow) {
  return typeof row["Order"] === "number" ? row["Order"] : 1000
}

function isPublished(row: NotionRow) {
  return row["Published"] === true
}

function getPeriod(row: NotionRow) {
  return { start: text(row["Start"]), end: text(row["End"]) || undefined }
}

function text(value: NotionRow[string] | undefined) {
  // Notion has no relative links, so those to this site are made so here.
  return typeof value === "string"
    ? value.replaceAll(`](${SITE_INFO.url}/`, "](/")
    : ""
}

function list(value: NotionRow[string] | undefined) {
  return Array.isArray(value) ? value : []
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}
