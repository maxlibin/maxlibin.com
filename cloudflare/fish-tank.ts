// /living-room-fish-tank/ is the fish tank from github.com/maxlibin/threejs-fish-tank,
// built with base "/living-room-fish-tank/" and kept in the R2 bucket
// living-room-fish-tank, because three of its 3D files are larger than the
// 25 MiB a file that Workers static assets allow. scripts/upload-fish-tank.sh
// builds it and uploads every file, keyed by its path inside dist/.

export const FISH_TANK_PREFIX = "/living-room-fish-tank/"

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  glb: "model/gltf-binary",
  gltf: "model/gltf+json",
  bin: "application/octet-stream",
  exr: "image/x-exr",
  hdr: "image/vnd.radiance",
  ktx2: "image/ktx2",
  wasm: "application/wasm",
  txt: "text/plain; charset=utf-8",
}

export const contentTypeFor = (key: string): string =>
  TYPES[key.slice(key.lastIndexOf(".") + 1).toLowerCase()] ??
  "application/octet-stream"

// The page itself is checked on every visit so a new build shows at once; the
// models and textures are cached for a day.
const cacheControlFor = (key: string): string =>
  key.endsWith(".html")
    ? "public, max-age=0, must-revalidate"
    : "public, max-age=86400"

const contentRange = (range: R2Range, size: number): string => {
  let start: number
  let end: number
  if ("suffix" in range && range.suffix !== undefined) {
    start = Math.max(size - range.suffix, 0)
    end = size - 1
  } else {
    start = "offset" in range && range.offset !== undefined ? range.offset : 0
    const length =
      "length" in range && range.length !== undefined ? range.length : size - start
    end = Math.min(start + length, size) - 1
  }
  return `bytes ${start}-${end}/${size}`
}

export async function serveFishTank(
  request: Request,
  bucket: R2Bucket,
  path: string
): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { allow: "GET, HEAD" },
    })
  }
  let key: string
  try {
    key = decodeURIComponent(path.slice(FISH_TANK_PREFIX.length))
  } catch {
    return new Response("Not found", { status: 404 })
  }
  if (key === "" || key.endsWith("/")) key += "index.html"
  if (key.split("/").includes("..")) return new Response("Not found", { status: 404 })

  const object = await bucket.get(key, {
    range: request.headers,
    onlyIf: request.headers,
  })
  if (object === null) return new Response("Not found", { status: 404 })

  const headers = new Headers()
  object.writeHttpMetadata(headers)
  if (!headers.has("content-type")) headers.set("content-type", contentTypeFor(key))
  headers.set("cache-control", cacheControlFor(key))
  headers.set("etag", object.httpEtag)
  headers.set("last-modified", object.uploaded.toUTCString())
  headers.set("accept-ranges", "bytes")

  // A failed condition returns the object without a body.
  if (!("body" in object)) {
    const conditional =
      request.headers.has("if-none-match") || request.headers.has("if-modified-since")
    return new Response(null, { status: conditional ? 304 : 412, headers })
  }

  const body = request.method === "HEAD" ? null : object.body
  if (object.range && request.headers.has("range")) {
    headers.set("content-range", contentRange(object.range, object.size))
    return new Response(body, { status: 206, headers })
  }
  headers.set("content-length", String(object.size))
  return new Response(body, { status: 200, headers })
}
