// Run locally only. No website route reads the SQLite file or accepts writes.
import { mkdirSync, readFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { DatabaseSync } from "node:sqlite"
import { getStore } from "@netlify/blobs"

const [command, arg, url] = process.argv.slice(2)
process.umask(0o077)
const folder = join(homedir(), ".mini-max")
mkdirSync(folder, { recursive: true, mode: 0o700 })
const db = new DatabaseSync(join(folder, "journal.sqlite"))
db.exec(`CREATE TABLE IF NOT EXISTS journal (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  audience TEXT NOT NULL DEFAULT 'private',
  fact TEXT NOT NULL,
  link TEXT
)`)

// There is intentionally no command to publish a private row. Write a separate
// public summary instead. No timestamps, IDs or private entries leave SQLite.
const approved = () =>
  db
    .prepare(
      `SELECT fact, link FROM journal
  WHERE audience = 'public' ORDER BY id DESC LIMIT 3`
    )
    .all()

switch (command) {
  case "note": {
    if (process.stdin.isTTY) console.log("Private note (finish with Ctrl-D):")
    const note = readFileSync(0, "utf8").trim()
    if (!note) throw new Error("Empty note")
    db.prepare("INSERT INTO journal (fact) VALUES (?)").run(note)
    console.log("Saved locally. This note won't be synced.")
    break
  }
  case "share": {
    if (!arg?.trim() || arg.length > 400)
      throw new Error("Give a public fact of 1–400 characters")
    const link = url ? new URL(url) : null
    if (link && (link.protocol !== "https:" || link.username || link.password))
      throw new Error("Use a public HTTPS link")
    db.prepare(
      "INSERT INTO journal (audience, fact, link) VALUES ('public', ?, ?)"
    ).run(arg.trim(), link?.href ?? null)
    console.log("Queued locally. Run preview before sync.")
    break
  }
  case "list":
    console.table(db.prepare("SELECT * FROM journal ORDER BY id DESC").all())
    break
  case "remove":
    if (
      !db.prepare("DELETE FROM journal WHERE id = ?").run(Number(arg)).changes
    )
      throw new Error("Unknown ID")
    console.log("Removed locally. Sync again to update Mini Max.")
    break
  case "preview":
    console.table(approved())
    break
  case "json":
    // For Cloudflare: pipe into `yarn wrangler secret put MINI_MAX_APPROVED`.
    process.stdout.write(JSON.stringify(approved()))
    break
  case "sync": {
    const { NETLIFY_SITE_ID: siteID, NETLIFY_AUTH_TOKEN: token } = process.env
    if (!siteID || !token)
      throw new Error("Set NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN locally")
    const store = getStore({
      name: "mini-max",
      siteID,
      token,
      consistency: "strong",
    })
    const facts = approved()
    await store.setJSON("approved", facts)
    await store.delete("greetings")
    console.log(
      `Synced ${facts.length} public facts. The next visit will refresh the greetings.`
    )
    break
  }
  default:
    console.log(
      "Commands: note | share 'public fact' [https://…] | list | remove ID | preview | json | sync"
    )
    process.exitCode = 1
}
db.close()
