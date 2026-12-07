import { GitMergeIcon, NetworkIcon } from "lucide-react"

import type { Project } from "../types/projects"

/** Open source contributions, rendered with the same card as projects. */
export const OPEN_SOURCE: Project[] = [
  {
    id: "pangolin",
    title: "Pangolin",
    period: {
      start: "12.2026",
      end: "12.2026",
    },
    link: "https://github.com/fosrl/pangolin/pulls?q=is%3Apr+author%3Aishyverma",
    skills: ["TypeScript", "2 merged PRs"],
    description: `Self-hosted tunneled reverse proxy.
- Added a flag restoring internal targets on local sites (e.g. Podman) after a 1.28 security change, with tests ([#4235](https://github.com/fosrl/pangolin/pull/4235)).
- Fixed a false deprecated-ACME warning when the private config file is absent ([#4232](https://github.com/fosrl/pangolin/pull/4232)).`,
    icon: <GitMergeIcon />,
    isExpanded: true,
  },
  {
    id: "graphify",
    title: "Graphify",
    period: {
      start: "12.2026",
      end: "12.2026",
    },
    link: "https://github.com/Graphify-Labs/graphify/pulls?q=is%3Apr+author%3Aishyverma",
    skills: ["Python", "Static Analysis", "5 merged PRs"],
    description: `Codebase-to-knowledge-graph tool.
- Fixed call and import resolution in the static-analysis engine across JS, Python, C++ and Bash: require() in expressions, global and comprehension scoping, C++ namespace aliases, same-line source order, each with tests.
- Stopped code stubs binding to YAML mapping keys, removing 22 false edges on the mem0 repo (#5778).`,
    icon: <NetworkIcon />,
  },
]
