import {
  BirdIcon,
  BotIcon,
  BoxIcon,
  CodeXmlIcon,
  DatabaseZapIcon,
  GitMergeIcon,
  GitPullRequestIcon,
  GlobeIcon,
  NetworkIcon,
  TerminalIcon,
  UsersIcon,
} from "lucide-react"

/** The names are the options of the Icon column in Notion. */
const ICONS: Record<string, React.ReactElement> = {
  bird: <BirdIcon />,
  bot: <BotIcon />,
  box: <BoxIcon />,
  code: <CodeXmlIcon />,
  database: <DatabaseZapIcon />,
  globe: <GlobeIcon />,
  merge: <GitMergeIcon />,
  network: <NetworkIcon />,
  "pull-request": <GitPullRequestIcon />,
  terminal: <TerminalIcon />,
  users: <UsersIcon />,
}

export function getIcon(name: string | undefined) {
  return name ? ICONS[name] : undefined
}
