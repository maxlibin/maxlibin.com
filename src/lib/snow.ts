// Snow over the page, in the style of Claude Code's /snow: "*" and "." flakes
// on a full-screen canvas that never blocks clicks or scrolling.

const LAYER_ID = "snow"
const PIXELS_PER_FLAKE = 9000

type Flake = {
  char: "*" | "."
  opacity: number
  x: number
  y: number
  // Screen heights per second.
  speed: number
}

const createFlake = (): Flake => {
  const depth = Math.random()
  return {
    char: depth > 0.6 ? "*" : ".",
    opacity: 0.3 + depth * 0.7,
    x: Math.random(),
    y: Math.random(),
    speed: 0.03 + depth * 0.05,
  }
}

const createHint = (): HTMLButtonElement => {
  const hint = document.createElement("button")
  hint.type = "button"
  hint.textContent = "/snow to turn off"
  hint.className =
    "fixed bottom-4 right-4 z-40 font-mono text-xs text-faint hover:text-fg transition-colors"
  hint.addEventListener("click", toggleSnow)
  return hint
}

const drawFlakes = (
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
  flakes: Flake[],
  seconds: number
): void => {
  const { innerWidth: width, innerHeight: height, devicePixelRatio } = window
  // Setting the size also clears the canvas and resets its state.
  canvas.width = width * devicePixelRatio
  canvas.height = height * devicePixelRatio
  context.scale(devicePixelRatio, devicePixelRatio)
  context.font = "16px ui-monospace, monospace"
  context.fillStyle = getComputedStyle(canvas).color
  for (const { char, opacity, x, y, speed } of flakes) {
    const sway = Math.sin(seconds * 0.5 + x * 50) * 12
    context.globalAlpha = opacity
    context.fillText(
      char,
      x * width + sway,
      ((y + seconds * speed) % 1) * (height + 16)
    )
  }
}

const startSnow = (): void => {
  const layer = document.createElement("div")
  layer.id = LAYER_ID
  const canvas = document.createElement("canvas")
  canvas.className =
    "fixed inset-0 z-40 w-full h-full pointer-events-none text-muted"
  canvas.setAttribute("aria-hidden", "true")
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Snow: this browser has no 2D canvas context")

  layer.append(canvas, createHint())
  document.body.append(layer)

  const flakes = Array.from(
    {
      length: Math.round(
        (window.innerWidth * window.innerHeight) / PIXELS_PER_FLAKE
      ),
    },
    createFlake
  )
  const frame = (milliseconds: number): void => {
    if (!layer.isConnected) return
    drawFlakes(canvas, context, flakes, milliseconds / 1000)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

export const toggleSnow = (): void => {
  const layer = document.getElementById(LAYER_ID)
  if (layer) layer.remove()
  else startSnow()
}
