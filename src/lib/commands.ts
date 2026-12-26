import { toggleSnow } from "./snow"

export type SiteCommand = {
  name: `/${string}`
  description: string
  run: () => void
}

// Everything the command menu offers. Add an entry here to add a command.
export const commands: SiteCommand[] = [
  { name: "/snow", description: "Make it snow", run: toggleSnow },
]
