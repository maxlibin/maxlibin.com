import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { claimGreetings, finishedGreetings, HOUR, RETRY_AFTER } from "../server/greetings.mts"
import { greetings } from "../server/muse.mts"

test("the sync selection excludes private notes, even after removing public facts", (t) => {
  const home = mkdtempSync(join(tmpdir(), "mini-max-"))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const run = (...args) =>
    execFileSync(process.execPath, ["scripts/mini-max.mjs", ...args], {
      env: { HOME: home, USERPROFILE: home, NODE_NO_WARNINGS: "1" },
      input: "private journal entry",
      encoding: "utf8",
    })
  run("note")
  run("share", "approved book", "https://example.org/book")
  assert.match(run("list"), /private journal entry/)
  assert.doesNotMatch(run("preview"), /private journal entry/)
  assert.match(run("preview"), /approved book/)
  run("remove", "2")
  assert.doesNotMatch(run("preview"), /approved book|private journal entry/)
})

test("model text can only link to a known source and can't add an extra URL", () => {
  const result = greetings(
    [
      { id: 0, text: "Read this", emoji: "📚", link: "https://example.org" },
      { id: 1, text: "https://example.org" },
      { id: 9, text: "Missing" },
      { id: 0, text: "Duplicate" },
    ],
    [
      { fact: "Post", link: "/post/" },
      { fact: "Book", link: null },
    ]
  )
  assert.deepEqual(result, [
    { answer: "Read this", link: "/post/", emoji: "📚" },
  ])
})

test("one visitor reserves the hour, others get nothing until the lines are saved", () => {
  const now = 1_000_000
  const first = claimGreetings(undefined, now)
  assert.deepEqual(first, { reserve: { until: now + HOUR, lines: [] } })
  // A second visitor during generation sees the reservation's empty lines.
  assert.deepEqual(claimGreetings(first.reserve, now + 1), { lines: [] })
  const lines = [{ answer: "Hello", link: null, emoji: "👋" }]
  const saved = finishedGreetings(lines, now + 2)
  assert.deepEqual(claimGreetings(saved, now + 3), { lines })
  // After the hour, the next visitor reserves a new batch.
  assert.ok("reserve" in claimGreetings(saved, now + 2 + HOUR))
})

test("a failed generation backs off for ten minutes", () => {
  const saved = finishedGreetings([], 0)
  assert.equal(saved.until, RETRY_AFTER)
  assert.deepEqual(claimGreetings(saved, RETRY_AFTER - 1), { lines: [] })
  assert.ok("reserve" in claimGreetings(saved, RETRY_AFTER))
})
