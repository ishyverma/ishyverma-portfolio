import { BotIcon, DatabaseZapIcon, GitPullRequestIcon } from "lucide-react"

import type { Project } from "../types/projects"

export const PROJECTS: Project[] = [
  {
    id: "spool",
    title: "Spool",
    period: {
      start: "2026",
      end: "2026",
    },
    link: "https://github.com/ishyverma",
    skills: [
      "TypeScript",
      "Python",
      "PostgreSQL",
      "gRPC/Protobuf",
      "OpenTelemetry",
      "Prometheus",
      "Docker",
    ],
    description: `Durable execution engine for AI agents on plain Postgres. Steps are journaled, so a crashed run resumes on another worker without redoing finished work. SDKs on npm and PyPI. / [Read the write-up](/blog/building-spool)
- Scaled one engine from 484 to 9,907 steps/s and cut trigger-to-start p99 from 255 ms to 10.2 ms with concurrent stream handling, group commit of step reports and LISTEN/NOTIFY wake-ups.
- Safe across many engines: leases with fencing tokens, SKIP LOCKED claims, per-tenant fairness.
- Chaos suite in CI kills workers (1,000x nightly), engines and Postgres; an independent ledger confirms 0 lost steps and 0 duplicate effects.`,
    icon: <DatabaseZapIcon />,
    isExpanded: true,
  },
  {
    id: "scaffold",
    title: "Scaffold",
    period: {
      start: "2026",
      end: "2026",
    },
    link: "https://github.com/ishyverma",
    skills: [
      "TypeScript",
      "Bun",
      "Hono",
      "BullMQ",
      "Redis",
      "PostgreSQL",
      "Drizzle",
      "Turborepo",
    ],
    description: `GitHub App that reviews pull requests.
- A Hono server verifies HMAC-SHA256 webhooks and queues PRs in BullMQ.
- An Octokit + Groq LLaMA pipeline posts PR summaries and inline comments on security, performance and quality.`,
    icon: <GitPullRequestIcon />,
  },
  {
    id: "ai-coding-agent",
    title: "AI Coding Agent",
    period: {
      start: "2026",
      end: "2026",
    },
    link: "https://github.com/ishyverma",
    skills: ["Python", "LangGraph", "LangSmith", "Docker", "GitHub Actions"],
    description: `LangGraph state-machine agent that plans, writes code, calls tools and corrects itself.
- LangSmith evals on 50+ benchmark cases; raised code acceptance to ~74% (+22% over baseline).`,
    icon: <BotIcon />,
  },
]
