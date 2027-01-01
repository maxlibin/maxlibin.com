import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { batch } from "../netlify/functions/hello.mts"
import { greetings } from "../netlify/lib/muse.mts"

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

test("simultaneous visitors share one generation and later visitors get the cached lines", async () => {
  let record = null
  const store = {
    async getWithMetadata() {
      return record
    },
    async setJSON(_key, data, options) {
      if (options.onlyIfNew ? record : record?.etag !== options.onlyIfMatch)
        return { modified: false }
      record = { data, etag: String(Number(record?.etag ?? 0) + 1) }
      return { modified: true, etag: record.etag }
    },
  }
  let calls = 0
  const lines = [{ answer: "Hello", link: null }]
  const generate = async () => {
    calls++
    return lines
  }
  await Promise.all([batch(store, generate), batch(store, generate)])
  assert.deepEqual(await batch(store, generate), lines)
  assert.equal(calls, 1)
  record.data.until = 0
  await batch(store, generate)
  assert.equal(calls, 2)
})
