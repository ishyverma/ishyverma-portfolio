import type { Education } from "@/features/portfolio/types/education"

export const EDUCATION: Education[] = [
  {
    id: "newton-school-of-technology",
    school: "Newton School of Technology",
    degree: "B.Tech",
    fieldOfStudy: "Computer Science & Artificial Intelligence",
    period: {
      start: "2024",
      end: "2028",
    },
    description: `- Third-year student, Haryana, India.
- Focus on backend systems, distributed systems and AI engineering.`,
    skills: [
      "Data Structures & Algorithms",
      "Computer Networks",
      "Databases",
      "Operating Systems",
      "Machine Learning",
    ],
    isExpanded: true,
  },
]
