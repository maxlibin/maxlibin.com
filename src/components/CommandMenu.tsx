import { Command } from "cmdk"
import { useState } from "react"
import { createRoot } from "react-dom/client"
import { commands, type SiteCommand } from "../lib/commands"

type Props = { initialSearch: string; onClose: () => void }

const CommandMenu = ({ initialSearch, onClose }: Props) => {
  const [search, setSearch] = useState(initialSearch)

  const select = (command: SiteCommand): void => {
    onClose()
    command.run()
  }

  return (
    <Command.Dialog
      open
      onOpenChange={onClose}
      label="Command menu"
      overlayClassName="fixed inset-0 z-50 bg-black/40"
      contentClassName="fixed z-50 top-[20vh] left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-lg rounded-xl border border-line bg-surface text-muted shadow-2xl overflow-hidden"
    >
      {/* autoFocus stops the dialog from focusing the input itself, which would
          select the initial search so that the next key replaces it. */}
      <Command.Input
        autoFocus
        value={search}
        onValueChange={setSearch}
        placeholder="Type a command…"
        className="w-full bg-transparent px-4 py-3 text-base text-fg placeholder:text-faint border-b border-line outline-none"
      />
      <Command.List className="max-h-72 overflow-y-auto p-2">
        <Command.Empty className="px-3 py-2 text-sm text-faint">
          No commands found.
        </Command.Empty>
        {commands.map((command) => (
          <Command.Item
            key={command.name}
            value={command.name}
            keywords={[command.description]}
            onSelect={() => select(command)}
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm cursor-pointer data-[selected=true]:bg-bg data-[selected=true]:text-fg"
          >
            <span className="font-mono">{command.name}</span>
            <span className="text-faint">{command.description}</span>
          </Command.Item>
        ))}
      </Command.List>
    </Command.Dialog>
  )
}

/** Mounts the menu, and unmounts it again once it is closed. */
export const openCommandMenu = (initialSearch: string): void => {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  const close = (): void => {
    root.unmount()
    container.remove()
  }
  root.render(<CommandMenu initialSearch={initialSearch} onClose={close} />)
}
