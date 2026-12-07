import type { User } from "@/features/portfolio/types/user"

export const USER: User = {
  firstName: "Shyam",
  lastName: "Verma",
  displayName: "Shyam Verma",
  username: "ishyverma",
  gender: "male",
  pronouns: "he/him",
  bio: "Backend and AI engineer. I build systems that don't lose work.",
  address: "Delhi, India",
  emailB64: "aXNoeWFtdmVyQGdtYWlsLmNvbQ==", // base64 encoded
  website: "https://github.com/ishyverma",
  jobTitle: "Backend & AI Engineer",
  jobs: [
    {
      title: "Backend Development Intern",
      company: "Swift Compute",
      website: "https://github.com/ishyverma",
      experienceId: "swift-compute",
    },
    {
      title: "CS & AI Student",
      company: "Newton School of Technology",
      website: "https://www.newtonschool.co",
    },
  ],
  about: `- I'm a backend and AI engineer, and a third-year B.Tech student in Computer Science & AI at Newton School of Technology.
- I built [Spool](#projects), a durable execution engine for AI agents on plain Postgres: crashed runs resume on another worker, one engine went from 484 to 9,907 steps/s, and a nightly chaos suite confirms 0 lost steps.
- I shipped the backend MVP for GPU instance management at [Swift Compute](#experience) (San Francisco, remote) in a 5-week sprint, and I contribute to open source projects like Pangolin and Graphify.
`,
  // Uses your GitHub avatar. Replace with your own images in /public/images.
  avatar: "https://github.com/ishyverma.png",
  avatarOutline: "https://github.com/ishyverma.png",
  avatarMonochrome: "https://github.com/ishyverma.png",
  ogImage:
    "/og/simple?title=Shyam%20Verma&description=Backend%20and%20AI%20engineer.%20I%20build%20systems%20that%20don%27t%20lose%20work.",
  ogVideo: "",
  namePronunciationUrl: "",
  timeZone: "Asia/Kolkata",
  keywords: [
    "shyam verma",
    "ishyverma",
    "shyam",
    "backend engineer",
    "ai engineer",
    "durable execution",
    "spool",
    "newton school of technology",
  ],
  dateCreated: "2026-12-07", // YYYY-MM-DD
}
