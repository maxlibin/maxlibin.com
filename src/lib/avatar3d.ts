// The cartoon Max on the homepage: loads public/avatar.glb (built by
// scripts/avatar.py), draws it with three.js and animates it.
import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  type Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  WebGLRenderer,
} from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"

export type Reaction = "asleep" | "waving" | "talking" | "snow" | "idle"

export type Avatar = {
  wave: () => void
  setAsleep: (isAsleep: boolean) => void
  setSnowing: (isSnowing: boolean) => void
  setTalking: (isTalking: boolean) => void
  /** Shapes the mouth for one letter; only visible while talking. */
  sayLetter: (letter: string) => void
}

type Viseme = { aa: number; oo: number; ee: number }

const WAVE_SECONDS = 1.9
const AWAKE_AFTER_WAVE_SECONDS = 5
const AWAKE_AFTER_TALK_SECONDS = 3
const IDLE_AFTER_SECONDS = 4
const BLINK_SECONDS = 0.18

const now = (): number => performance.now() / 1000

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/** Moves a value towards its target, smoothly and independent of frame rate. */
const approach = (
  from: number,
  to: number,
  rate: number,
  seconds: number
): number => from + (to - from) * (1 - Math.exp(-rate * seconds))

const visemeFor = (letter: string): Viseme => {
  const char = letter.toLowerCase()
  const strength = 0.45 + Math.random() * 0.4
  const closed: Viseme = { aa: 0, oo: 0, ee: 0 }
  if (!/[a-z0-9]/.test(char) || "bmp".includes(char)) return closed
  if ("ai".includes(char)) return { ...closed, aa: strength }
  if ("ouw".includes(char)) return { ...closed, oo: strength }
  if ("eysz".includes(char)) return { ...closed, ee: strength }
  return { ...closed, aa: 0.2 }
}

const createScene = (renderer: WebGLRenderer, model: Object3D): Scene => {
  const scene = new Scene()
  scene.environment = new PMREMGenerator(renderer).fromScene(
    new RoomEnvironment(),
    0.04
  ).texture
  scene.environmentIntensity = 0.55
  const front = new DirectionalLight(0xfff4ea, 1.5)
  front.position.set(2.5, 3.5, 6)
  const coolRim = new DirectionalLight(0x8fa4ff, 2.6)
  coolRim.position.set(-5, 3, -1.5)
  const warmRim = new DirectionalLight(0xffc7b0, 1.2)
  warmRim.position.set(5, 0, -2)
  scene.add(
    new HemisphereLight(0xffffff, 0xffb9a0, 1.15),
    front,
    coolRim,
    warmRim,
    model
  )
  return scene
}

const findPart = (model: Object3D, name: string): Object3D => {
  const part = model.getObjectByName(name)
  if (!part) throw new Error(`Avatar: the model has no part named ${name}`)
  return part
}

const findMesh = (model: Object3D, name: string): Mesh => {
  const part = findPart(model, name)
  if (!(part instanceof Mesh)) throw new Error(`Avatar: ${name} is not a mesh`)
  return part
}

const setShape = (meshes: Mesh[], shape: string, amount: number): void => {
  for (const mesh of meshes) {
    const index = mesh.morphTargetDictionary?.[shape]
    if (index === undefined || !mesh.morphTargetInfluences) {
      throw new Error(`Avatar: ${mesh.name} has no shape key named ${shape}`)
    }
    mesh.morphTargetInfluences[index] = amount
  }
}

export const createAvatar = async (
  canvas: HTMLCanvasElement,
  modelUrl: string,
  onReaction: (reaction: Reaction) => void
): Promise<Avatar> => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
  renderer.toneMapping = NeutralToneMapping

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const { scene: model } = await loader.loadAsync(modelUrl)
  const scene = createScene(renderer, model)
  const camera = new PerspectiveCamera(22, 1, 0.1, 50)
  camera.position.set(0, 0.06, 7.7)
  camera.lookAt(0, 0.06, 0)

  const head = findPart(model, "Head")
  const hand = findPart(model, "Hand")
  const snow = findPart(model, "Snow")
  const irises = ["IrisL", "IrisR"].map((name) => findPart(model, name))
  const glints = ["GlintL", "GlintR"].map((name) => findPart(model, name))
  const brows = ["BrowL", "BrowR"].map((name) => findPart(model, name))
  const lids = ["LidL", "LidR", "LashL", "LashR"].map((name) =>
    findMesh(model, name)
  )
  const lips = ["Mouth", "Teeth"].map((name) => findMesh(model, name))
  const headY = head.position.y
  const browY = brows.map((brow) => brow.position.y)

  // What is going on around the avatar...
  let pointer = { x: 0, y: 0, movedAt: -Infinity }
  let isAsleep = false
  let isSnowing = false
  let isTalking = false
  let viseme = visemeFor(" ")
  let waveUntil = 0
  let awakeUntil = 0
  let blinkAt = now() + 1.5
  // ...and how far its pose has followed.
  let pose = {
    yaw: 0,
    pitch: 0,
    gazeX: 0,
    gazeY: 0,
    smile: 0.62,
    wave: 0,
    sleep: 0,
    snow: 0,
    aa: 0,
    oo: 0,
    ee: 0,
  }

  const lookTarget = (time: number): { x: number; y: number } => {
    const isIdle = time - pointer.movedAt > IDLE_AFTER_SECONDS
    if (isTalking) return { x: pointer.x * 0.35, y: pointer.y * 0.35 }
    if (!isIdle) return pointer
    if (isSnowing) {
      return {
        x: Math.sin(time * 0.5) * 0.6,
        y: -0.75 + Math.sin(time * 0.7) * 0.12,
      }
    }
    return {
      x: Math.sin(time * 0.55) * Math.sin(time * 0.23) * 0.7,
      y: Math.sin(time * 0.41) * 0.25,
    }
  }

  let previousReaction: Reaction | undefined
  const updatePose = (time: number, seconds: number): void => {
    const asleep = isAsleep && time > awakeUntil
    const waving = time < waveUntil
    const reaction = asleep
      ? "asleep"
      : waving
        ? "waving"
        : isTalking
          ? "talking"
          : isSnowing
            ? "snow"
            : "idle"
    if (reaction !== previousReaction) {
      previousReaction = reaction
      onReaction(reaction)
    }
    const look = asleep ? { x: 0, y: 0 } : lookTarget(time)
    const mouth = isTalking ? viseme : visemeFor(" ")
    const smile = asleep ? 0 : waving ? 1 : isTalking ? 0.1 : 0.62
    const follow = (from: number, to: number, rate: number): number =>
      approach(from, to, rate, seconds)
    pose = {
      yaw: follow(pose.yaw, look.x, 5),
      pitch: follow(pose.pitch, look.y, 5),
      gazeX: follow(pose.gazeX, look.x, 12),
      gazeY: follow(pose.gazeY, look.y, 12),
      smile: follow(pose.smile, smile, 8),
      wave: follow(pose.wave, waving ? 1 : 0, 9),
      sleep: follow(pose.sleep, asleep ? 1 : 0, asleep ? 2.5 : 9),
      snow: follow(pose.snow, isSnowing ? 1 : 0, isSnowing ? 0.35 : 5),
      aa: follow(pose.aa, mouth.aa, 22),
      oo: follow(pose.oo, mouth.oo, 22),
      ee: follow(pose.ee, mouth.ee, 22),
    }
  }

  const applyPose = (time: number): void => {
    const nod = isTalking ? 1 : 0
    head.rotation.set(
      pose.pitch * 0.26 +
        pose.sleep * (0.2 + Math.sin(time * 1.3) * 0.03) +
        nod * Math.sin(time * 5.1) * 0.025,
      pose.yaw * 0.5,
      -pose.yaw * 0.05 +
        pose.sleep * 0.12 +
        pose.wave * 0.09 +
        nod * Math.sin(time * 2.3) * 0.03
    )
    head.position.y = headY + Math.sin(time * 1.9) * 0.022

    if (time > blinkAt + BLINK_SECONDS) blinkAt = time + 2 + Math.random() * 3.5
    const blink =
      time > blinkAt
        ? Math.sin(((time - blinkAt) / BLINK_SECONDS) * Math.PI)
        : 0
    const shut = clamp(
      Math.max(blink, pose.sleep, 0.12 + 0.06 * pose.smile),
      0,
      1
    )
    // The lids rest closed; "half" and "open" lift them.
    setShape(lids, "open", Math.max(0, 1 - shut * 2))
    setShape(lids, "half", 1 - Math.abs(1 - shut * 2))
    for (const glint of glints) glint.visible = shut < 0.45
    for (const iris of irises) {
      iris.rotation.set(pose.gazeY * 0.14 + 0.02, pose.gazeX * 0.17, 0)
    }
    brows.forEach((brow, index) => {
      brow.position.y =
        browY[index] +
        pose.wave * 0.05 -
        pose.pitch * 0.03 -
        pose.sleep * 0.04 +
        pose.aa * 0.03
    })

    setShape(lips, "smile", pose.smile)
    setShape(lips, "aa", pose.aa)
    setShape(lips, "oo", pose.oo)
    setShape(lips, "ee", pose.ee)

    hand.visible = pose.wave > 0.02
    hand.scale.setScalar(pose.wave)
    hand.rotation.z = 0.15 + Math.sin(time * 11) * 0.28 * pose.wave
    snow.visible = pose.snow > 0.03
    snow.scale.setScalar(0.72 + 0.28 * pose.snow)
  }

  let previous = now()
  const draw = (): void => {
    const time = now()
    updatePose(time, Math.min(0.05, time - previous))
    previous = time
    applyPose(time)
    renderer.render(scene, camera)
  }

  new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false)
    draw()
  }).observe(canvas)
  // Browsers already pause the loop in hidden tabs; this pauses it off screen.
  new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? draw : null)
  }).observe(canvas)

  const wave = (): void => {
    waveUntil = now() + WAVE_SECONDS
    awakeUntil = Math.max(awakeUntil, now() + AWAKE_AFTER_WAVE_SECONDS)
  }
  canvas.addEventListener("pointerenter", wave)
  canvas.addEventListener("click", wave)
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return
    const box = canvas.getBoundingClientRect()
    const x = event.clientX - box.left - box.width / 2
    const y = event.clientY - box.top - box.height / 2
    pointer = {
      x: clamp(x / (window.innerWidth * 0.4), -1, 1),
      y: clamp(y / (window.innerHeight * 0.45), -1, 1),
      movedAt: now(),
    }
  })

  return {
    wave,
    setAsleep: (value) => {
      isAsleep = value
    },
    setSnowing: (value) => {
      isSnowing = value
    },
    setTalking: (value) => {
      isTalking = value
      awakeUntil = value ? Infinity : now() + AWAKE_AFTER_TALK_SECONDS
    },
    sayLetter: (letter) => {
      viseme = visemeFor(letter)
    },
  }
}
