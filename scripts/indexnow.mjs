#!/usr/bin/env node
// Tell IndexNow search engines (Bing, Yandex, Seznam, Naver and others, which
// share submissions) that pages on maxlibin.com changed.
//
//   node scripts/indexnow.mjs https://maxlibin.com/a/ https://maxlibin.com/b/
//   node scripts/indexnow.mjs --all     # every URL in the live sitemap
//
// The key is public by design: search engines confirm it by fetching
// https://maxlibin.com/<key>.txt, which lives in public/.
const SITE = "https://maxlibin.com"
const KEY = "e9dab783eb6743c0a8226785bcff35a5"
const ENDPOINT = "https://api.indexnow.org/indexnow"

const sitemapUrls = async () => {
  const index = await (await fetch(`${SITE}/sitemap-index.xml`)).text()
  const children = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  const urls = []
  for (const child of children) {
    const xml = await (await fetch(child)).text()
    urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))
  }
  return urls
}

const args = process.argv.slice(2)
const urls = args.includes("--all")
  ? await sitemapUrls()
  : args.filter((u) => u.startsWith(`${SITE}/`))

if (urls.length === 0) {
  console.log("No maxlibin.com URLs to submit.")
  process.exit(0)
}

const res = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key: KEY,
    keyLocation: `${SITE}/${KEY}.txt`,
    urlList: urls.slice(0, 10000),
  }),
})

console.log(`IndexNow answered ${res.status} for ${urls.length} URLs`)
for (const url of urls) console.log(`  ${url}`)
// 200 and 202 mean accepted; anything else means the submission failed.
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text())
  process.exit(1)
}
