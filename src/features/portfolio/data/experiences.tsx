import { CodeXmlIcon, UsersIcon } from "lucide-react"

import type { Experience } from "@/features/portfolio/types/experiences"

export const EXPERIENCES: Experience[] = [
  {
    id: "swift-compute",
    companyName: "Swift Compute",
    location: "San Francisco, CA",
    locationType: "Remote",
    positions: [
      {
        id: "1",
        title: "Backend Development Intern",
        employmentPeriod: {
          start: "05.2026",
          end: "06.2026",
        },
        employmentType: "Internship",
        icon: <CodeXmlIcon />,
        description: `- Integrated the Alibaba Cloud Python SDK to provision, manage and monitor GPU instances.
- Built REST APIs for GPU instance operations with structured error handling, retries and status monitoring.
- Shipped the backend MVP in a 5-week sprint; it powered the company's first client demo.`,
        skills: [
          "Python",
          "Alibaba Cloud SDK",
          "REST APIs",
          "GPU Infrastructure",
          "Error Handling",
          "Retries",
        ],
        isExpanded: true,
      },
    ],
  },
  {
    id: "get-interview-confidence",
    companyName: "Get Interview Confidence",
    locationType: "Remote",
    positions: [
      {
        id: "1",
        title: "Team Lead, Website Development Intern",
        employmentPeriod: {
          start: "04.2025",
          end: "05.2025",
        },
        employmentType: "Internship",
        icon: <UsersIcon />,
        description: `- Led 6 interns through a full site rebuild, owning design reviews, PR feedback and production deploys.
- Moved the site from Webflow to Next.js + Tailwind, reaching Lighthouse 90+, with per-PR Vercel previews.`,
        skills: [
          "Next.js",
          "Tailwind CSS",
          "Vercel",
          "Team Leadership",
          "Code Review",
        ],
      },
    ],
  },
]
