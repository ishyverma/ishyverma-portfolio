import type { OpenSourceEntry } from "../types/open-source"
import { getIcon } from "./icons"

/**
 * Open source contributions, for when Notion isn't connected. The counts and
 * dates come from GitHub, along with any repository not listed here.
 */
export const OPEN_SOURCE: OpenSourceEntry[] = [
  {
    title: "Graphify",
    repo: "Graphify-Labs/graphify",
    skills: ["Python", "Static Analysis"],
    description: `Codebase-to-knowledge-graph tool.
- Fixed call and import resolution in the static-analysis engine across JS, TypeScript, Python, Java, Kotlin, C++ and Bash: require() in expressions, method calls on fresh instances, method references, overloads told apart by argument count, and C++ namespace aliases.
- Stopped code stubs binding to YAML mapping keys, removing 22 false edges on the mem0 repo (#5778).`,
    icon: getIcon("network"),
    isExpanded: true,
    fallback: { label: "13 merged commits", start: "12.2026", end: "12.2026" },
  },
  {
    title: "Meshery",
    repo: "meshery/meshery",
    skills: ["React", "Kubernetes"],
    description: `Cloud native manager for Kubernetes.
- Fixed the Design Configurator's YAML editor: it stays alive on invalid input and shows parse errors inline ([#25362](https://github.com/meshery/meshery/pull/25362)), and the cursor stays put while typing ([#25356](https://github.com/meshery/meshery/pull/25356)).
- Fractional and signed Kubernetes quantities now parse correctly ([#25087](https://github.com/meshery/meshery/pull/25087)), and components use their most recent API version ([#25122](https://github.com/meshery/meshery/pull/25122)).`,
    icon: getIcon("globe"),
    fallback: { label: "4 merged PRs", start: "12.2026", end: "12.2026" },
  },
  {
    title: "Pangolin",
    repo: "fosrl/pangolin",
    skills: ["TypeScript"],
    description: `Self-hosted tunneled reverse proxy.
- Fixed the dashboard showing an old client version after an upgrade, by saving it before any early return ([#4252](https://github.com/fosrl/pangolin/pull/4252)).
- Added a flag restoring internal targets on local sites (e.g. Podman) after a 1.28 security change, with tests ([#4235](https://github.com/fosrl/pangolin/pull/4235)).
- Fixed a false deprecated-ACME warning when the private config file is absent ([#4232](https://github.com/fosrl/pangolin/pull/4232)).`,
    icon: getIcon("merge"),
    fallback: { label: "3 merged PRs", start: "12.2026", end: "12.2026" },
  },
  {
    title: "HydraDB",
    repo: "hydra-db/hydradb",
    skills: ["Rust", "Graph Databases"],
    description: `Graph database on object storage.
- Matrix dimensions in a dump are checked before cells are expanded, so a bad dump is rejected instead of running out of memory or hanging, with tests ([#389](https://github.com/hydra-db/hydradb/pull/389)).
- Stopped the runtime smoke test from checking a stale node ([#390](https://github.com/hydra-db/hydradb/pull/390)).`,
    icon: getIcon("database"),
    fallback: { label: "2 merged PRs", start: "12.2026", end: "12.2026" },
  },
]
