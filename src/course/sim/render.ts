/**
 * A tiny photographic renderer. A café scene is built from layers at known distances from the camera.
 * Each layer is blurred by its circle of confusion (thin-lens optics), the moving cyclist is smeared by the
 * shutter time, the whole frame is brightened or darkened by the exposure, and sensor noise is added by ISO.
 */
import { rng } from '../../kit/anim'

export const W = 960
export const H = 640
const BASE_FOCAL = 24 // mm: the layers are drawn for a 24 mm field of view
const SENSOR_W = 36 // mm, full frame

export type Light = 'sun' | 'cloud' | 'dusk' | 'night'
export const LIGHT_EV: Record<Light, number> = { sun: 15, cloud: 12, dusk: 8, night: 5 }
export const LIGHT_LABEL: Record<Light, string> = { sun: 'Bright sun', cloud: 'Overcast', dusk: 'Dusk', night: 'Night street' }

export interface CamParams {
  aperture: number // f-number
  shutter: number // seconds
  iso: number
  focus: number // metres
  focal: number // mm
  light: Light
  tripod: boolean
}

/** Circle of confusion diameter in output pixels for an object at distance d (m). */
export function cocPx(p: CamParams, d: number) {
  const f = p.focal / 1000
  const s = Math.max(p.focus, f * 1.01)
  const c = ((f * f) / (p.aperture * (s - f))) * (Math.abs(d - s) / d) // metres on the sensor
  return (c * 1000 / SENSOR_W) * W
}

/** Exposure error in stops: positive = too bright. */
export function exposureStops(p: CamParams) {
  const ev100 = Math.log2((p.aperture * p.aperture) / p.shutter) - Math.log2(p.iso / 100)
  return LIGHT_EV[p.light] - ev100
}

/** Depth of field limits (near, far) in metres, circle of confusion 0.03 mm. */
export function dofLimits(p: CamParams) {
  const f = p.focal
  const c = 0.03
  const Hh = (f * f) / (p.aperture * c) + f // hyperfocal, mm
  const s = p.focus * 1000
  const near = (s * (Hh - f)) / (Hh + s - 2 * f)
  const far = s >= Hh ? Infinity : (s * (Hh - f)) / (Hh - s)
  return [near / 1000, far / 1000] as const
}

const mk = () => {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  return c
}

const SKY: Record<Light, [string, string, string]> = {
  sun: ['#4f9de8', '#9cc9f2', '#dceefc'],
  cloud: ['#8e9aa8', '#b7c0ca', '#d7dce2'],
  dusk: ['#2b2d6e', '#a2527d', '#f2a65a'],
  night: ['#05070f', '#0d1530', '#1d2547'],
}

function drawSky(ctx: CanvasRenderingContext2D, light: Light) {
  const g = ctx.createLinearGradient(0, 0, 0, 420)
  const [a, b, c] = SKY[light]
  g.addColorStop(0, a)
  g.addColorStop(0.6, b)
  g.addColorStop(1, c)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  const R = rng(3)
  if (light === 'night') {
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.6})`
      ctx.fillRect(R() * W, R() * 300, 1.4, 1.4)
    }
    ctx.fillStyle = '#f4f1de'
    ctx.beginPath()
    ctx.arc(780, 90, 22, 0, Math.PI * 2)
    ctx.fill()
  } else if (light === 'sun') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    for (const [x, y, s] of [[180, 90, 1], [640, 60, 1.3], [860, 140, 0.8]] as const) {
      for (const [dx, dy, r] of [[0, 0, 26], [24, -10, 22], [48, 0, 24], [22, 10, 22]]) {
        ctx.beginPath()
        ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  } else if (light === 'dusk') {
    const g2 = ctx.createRadialGradient(300, 400, 10, 300, 400, 240)
    g2.addColorStop(0, 'rgba(255,210,140,0.9)')
    g2.addColorStop(1, 'rgba(255,210,140,0)')
    ctx.fillStyle = g2
    ctx.fillRect(0, 0, W, H)
  }
}

function drawBuildings(ctx: CanvasRenderingContext2D, light: Light) {
  const R = rng(11)
  const dark = light === 'night' || light === 'dusk'
  let x = -10
  while (x < W) {
    const bw = 50 + R() * 70
    const bh = 90 + R() * 170
    const top = 430 - bh
    const shade = dark ? 18 + R() * 20 : 120 + R() * 60
    ctx.fillStyle = light === 'sun' ? `rgb(${shade + 20},${shade + 10},${shade})` : `rgb(${shade},${shade},${shade + 12})`
    ctx.fillRect(x, top, bw, bh + 10)
    for (let wy = top + 10; wy < 420; wy += 16) {
      for (let wx = x + 7; wx < x + bw - 10; wx += 13) {
        const lit = dark ? R() < 0.45 : R() < 0.05
        ctx.fillStyle = lit ? (dark ? '#ffd27a' : '#fff6d8') : dark ? 'rgba(0,0,0,0.35)' : 'rgba(40,60,90,0.35)'
        ctx.fillRect(wx, wy, 6, 8)
      }
    }
    x += bw + 4
  }
}

function drawTrees(ctx: CanvasRenderingContext2D, light: Light) {
  const R = rng(21)
  const dark = light === 'night'
  // far ground / plaza
  const g = ctx.createLinearGradient(0, 425, 0, H)
  g.addColorStop(0, dark ? '#1c1f2a' : light === 'dusk' ? '#5a4a52' : '#9c9488')
  g.addColorStop(1, dark ? '#0f1118' : light === 'dusk' ? '#3a3036' : '#7d766b')
  ctx.fillStyle = g
  ctx.fillRect(0, 425, W, H - 425)
  // paving lines
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'
  ctx.lineWidth = 1.5
  for (let i = -10; i < 20; i++) {
    ctx.beginPath()
    ctx.moveTo(W / 2 + i * 20, 425)
    ctx.lineTo(W / 2 + i * 140, H)
    ctx.stroke()
  }
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 112 + R() * 30
    const y = 360 + R() * 20
    ctx.fillStyle = dark ? '#1a1410' : '#4a3424'
    ctx.fillRect(x - 5, y, 10, 80)
    const leaf = dark ? ['#0c1a12', '#11241a'] : light === 'dusk' ? ['#2c4a2e', '#3c5e36'] : ['#2f7d3b', '#4f9b45']
    for (let k = 0; k < 7; k++) {
      ctx.fillStyle = leaf[k % 2]
      ctx.beginPath()
      ctx.arc(x + (R() - 0.5) * 60, y - 10 - R() * 50, 26 + R() * 16, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function drawSubject(ctx: CanvasRenderingContext2D, light: Light) {
  const dark = light === 'night'
  // table
  ctx.fillStyle = dark ? '#3b2a22' : '#7a5236'
  ctx.fillRect(470, 560, 18, 90)
  ctx.fillRect(760, 560, 18, 90)
  ctx.fillStyle = dark ? '#d9d2c4' : '#f1ebe0'
  ctx.beginPath()
  ctx.ellipse(625, 560, 240, 42, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(0,0,0,0.12)'
  ctx.beginPath()
  ctx.ellipse(625, 572, 236, 34, 0, 0, Math.PI)
  ctx.fill()
  // vase
  const vg = ctx.createLinearGradient(585, 0, 665, 0)
  vg.addColorStop(0, '#1d5f8c')
  vg.addColorStop(0.5, '#3a9ad6')
  vg.addColorStop(1, '#174b70')
  ctx.fillStyle = vg
  ctx.beginPath()
  ctx.moveTo(598, 440)
  ctx.quadraticCurveTo(570, 510, 596, 560)
  ctx.lineTo(654, 560)
  ctx.quadraticCurveTo(680, 510, 652, 440)
  ctx.closePath()
  ctx.fill()
  // stems and leaves
  ctx.strokeStyle = '#2f7a2f'
  ctx.lineWidth = 5
  const heads: [number, number, number][] = [[560, 300, 44], [660, 270, 52], [720, 350, 40], [600, 380, 34]]
  for (const [x, y] of heads) {
    ctx.beginPath()
    ctx.moveTo(625, 445)
    ctx.quadraticCurveTo((625 + x) / 2, (445 + y) / 2 + 30, x, y)
    ctx.stroke()
  }
  ctx.fillStyle = '#3a8f37'
  for (const [x, y, a] of [[600, 410, -0.7], [655, 400, 0.6], [690, 380, 0.9]] as const) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.ellipse(0, 0, 30, 10, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  // sunflowers
  for (const [x, y, r] of heads) {
    ctx.fillStyle = '#f7c21a'
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2
      ctx.save()
      ctx.translate(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62)
      ctx.rotate(a)
      ctx.beginPath()
      ctx.ellipse(0, 0, r * 0.42, r * 0.15, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = '#5a3412'
    ctx.beginPath()
    ctx.arc(x, y, r * 0.45, 0, Math.PI * 2)
    ctx.fill()
    // seed texture: fine detail that shows sharpness
    ctx.fillStyle = '#2d1806'
    for (let k = 0; k < 60; k++) {
      const a = k * 2.39996
      const rr = Math.sqrt(k / 60) * r * 0.42
      ctx.beginPath()
      ctx.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  // a small chalk sign with fine text (a sharpness target)
  ctx.fillStyle = '#1e2a24'
  ctx.fillRect(700, 470, 110, 74)
  ctx.strokeStyle = '#a0784e'
  ctx.lineWidth = 5
  ctx.strokeRect(700, 470, 110, 74)
  ctx.fillStyle = '#f5f2e8'
  ctx.font = '600 15px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('TODAY', 755, 493)
  ctx.font = '12px Georgia, serif'
  ctx.fillText('flat white  3.5', 755, 513)
  ctx.fillText('mint tea  2.9', 755, 530)
}

function drawForeground(ctx: CanvasRenderingContext2D) {
  // coffee cup close to the camera, bottom left
  ctx.fillStyle = '#f4f1ea'
  ctx.beginPath()
  ctx.moveTo(20, 470)
  ctx.lineTo(230, 470)
  ctx.lineTo(210, 660)
  ctx.lineTo(40, 660)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#c94f3d'
  ctx.fillRect(28, 540, 196, 30)
  ctx.strokeStyle = '#f4f1ea'
  ctx.lineWidth = 16
  ctx.beginPath()
  ctx.arc(232, 545, 40, -1.2, 1.2)
  ctx.stroke()
  ctx.fillStyle = '#6b3d1e'
  ctx.beginPath()
  ctx.ellipse(125, 472, 104, 18, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#d8b48a'
  ctx.beginPath()
  ctx.ellipse(125, 472, 40, 7, 0.2, 0, Math.PI * 2)
  ctx.fill()
  // leaves at the right edge
  ctx.fillStyle = '#2f6e34'
  for (const [x, y, a] of [[930, 120, 2.2], [945, 230, 2.6], [915, 330, 2.0], [950, 420, 2.9]] as const) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    ctx.beginPath()
    ctx.ellipse(0, 0, 90, 26, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

function drawCyclist(ctx: CanvasRenderingContext2D, x: number, light: Light) {
  const y = 470
  const dark = light === 'night'
  ctx.strokeStyle = dark ? '#c9ced8' : '#20242c'
  ctx.lineWidth = 3
  for (const wx of [x - 26, x + 26]) {
    ctx.beginPath()
    ctx.arc(wx, y, 18, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.strokeStyle = '#d6402f'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(x - 26, y)
  ctx.lineTo(x - 4, y - 26)
  ctx.lineTo(x + 18, y - 26)
  ctx.lineTo(x + 26, y)
  ctx.moveTo(x - 4, y - 26)
  ctx.lineTo(x + 2, y)
  ctx.lineTo(x - 26, y)
  ctx.stroke()
  // rider
  ctx.fillStyle = '#2b6cb0'
  ctx.beginPath()
  ctx.ellipse(x + 2, y - 50, 11, 20, 0.35, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#e8b48c'
  ctx.beginPath()
  ctx.arc(x + 12, y - 76, 9, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f1c40f'
  ctx.beginPath()
  ctx.arc(x + 12, y - 80, 9, Math.PI, 0)
  ctx.fill()
  ctx.strokeStyle = '#2b2b2b'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(x - 2, y - 34)
  ctx.lineTo(x + 4, y - 8)
  ctx.moveTo(x + 6, y - 60)
  ctx.lineTo(x + 20, y - 30)
  ctx.stroke()
  if (dark) {
    const g = ctx.createRadialGradient(x + 40, y - 20, 0, x + 40, y - 20, 30)
    g.addColorStop(0, 'rgba(255,250,220,0.95)')
    g.addColorStop(1, 'rgba(255,250,220,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x + 40, y - 20, 30, 0, Math.PI * 2)
    ctx.fill()
  }
}

// String-light bulb positions (drawn live so out-of-focus bulbs become proper bokeh discs).
const BULBS: [number, number][] = []
for (let k = 0; k <= 22; k++) {
  const x = -20 + k * 46
  BULBS.push([x, 70 + Math.sin((k / 22) * Math.PI) * 70 + ((k % 11) - 5) ** 2 * -1.2 + 30])
}

/** Layers ordered back to front with their distance from the camera in metres. */
const LAYERS = [
  { id: 'sky', d: 5000, draw: drawSky },
  { id: 'city', d: 150, draw: drawBuildings },
  { id: 'trees', d: 30, draw: drawTrees },
  { id: 'subject', d: 2, draw: drawSubject },
  { id: 'fore', d: 0.9, draw: (ctx: CanvasRenderingContext2D) => drawForeground(ctx) },
] as const
export const DEPTHS = { sky: 5000, city: 150, trees: 30, cyclist: 12, lights: 6, subject: 2, fore: 0.9 }

/** The part of the 24 mm frame that a longer lens sees: zooming centres on the flowers. */
export function crop(focal: number) {
  const zoom = focal / BASE_FOCAL
  const sw = W / zoom
  const sh = H / zoom
  const sx = Math.min(W - sw, Math.max(0, 610 - sw / 2))
  const sy = Math.min(H - sh, Math.max(0, 390 - sh / 2))
  return { sx, sy, sw, sh }
}

export class PhotoRenderer {
  private sharp = new Map<string, HTMLCanvasElement>()
  private blurred = new Map<string, HTMLCanvasElement>()
  private frame = mk()
  private scratch = mk()
  private noise: HTMLCanvasElement[] = []
  hist = new Array(64).fill(0)
  private histAt = 0

  constructor() {
    for (let n = 0; n < 4; n++) {
      const c = document.createElement('canvas')
      c.width = c.height = 256
      const x = c.getContext('2d')!
      const img = x.createImageData(256, 256)
      const R = rng(100 + n)
      for (let i = 0; i < img.data.length; i += 4) {
        const v = R()
        img.data[i] = Math.min(255, v * 255 + (R() - 0.5) * 120)
        img.data[i + 1] = Math.min(255, v * 255 + (R() - 0.5) * 120)
        img.data[i + 2] = Math.min(255, v * 255 + (R() - 0.5) * 120)
        img.data[i + 3] = 255
      }
      x.putImageData(img, 0, 0)
      this.noise.push(c)
    }
  }

  private layer(id: string, light: Light, draw: (ctx: CanvasRenderingContext2D, l: Light) => void) {
    const key = `${id}|${light}`
    let c = this.sharp.get(key)
    if (!c) {
      c = mk()
      draw(c.getContext('2d')!, light)
      this.sharp.set(key, c)
    }
    return c
  }

  private blurredLayer(id: string, light: Light, r: number, draw: (ctx: CanvasRenderingContext2D, l: Light) => void) {
    const src = this.layer(id, light, draw)
    const q = Math.round(Math.min(40, r) * 2) / 2
    if (q < 0.6) return src
    const key = `${id}|${light}|${q}`
    let c = this.blurred.get(key)
    if (!c) {
      if (this.blurred.size > 80) this.blurred.clear()
      c = mk()
      const x = c.getContext('2d')!
      x.filter = `blur(${q / 2}px)`
      x.drawImage(src, 0, 0)
      x.filter = 'none'
      this.blurred.set(key, c)
    }
    return c
  }

  /** Render the photo into `out` (any size) at time t. */
  render(out: CanvasRenderingContext2D, ow: number, oh: number, p: CamParams, t: number) {
    const zoom = p.focal / BASE_FOCAL
    const { sx, sy, sw, sh } = crop(p.focal)
    const f = this.frame.getContext('2d')!
    f.clearRect(0, 0, W, H)
    // camera shake when hand-holding a slow shutter (the 1/focal-length rule)
    const shakeLimit = 1 / p.focal
    const shake = p.tripod ? 0 : Math.max(0, (p.shutter / shakeLimit - 1) * 1.6)
    const shakeCopies = shake > 0.5 ? 6 : 1
    const put = (src: HTMLCanvasElement) => {
      for (let k = 0; k < shakeCopies; k++) {
        const a = k / Math.max(1, shakeCopies - 1)
        f.globalAlpha = shakeCopies > 1 ? 1 / (k + 1) : 1
        f.drawImage(src, sx + (a - 0.5) * shake * 0.8, sy + Math.sin(a * 5) * shake * 0.4, sw, sh, 0, 0, W, H)
      }
      f.globalAlpha = 1
    }
    const blurFor = (d: number) => cocPx(p, d) / zoom
    for (const L of LAYERS) {
      if (L.id === 'subject') {
        this.drawLights(p, t, zoom, sx, sy)
      }
      if (L.id === 'subject') this.drawCyclistLayer(p, t, zoom, sx, sy)
      put(this.blurredLayer(L.id, p.light, blurFor(L.d), L.draw as (c: CanvasRenderingContext2D, l: Light) => void))
    }
    // exposure
    const stops = exposureStops(p)
    const gain = Math.pow(2, stops)
    out.save()
    out.filter = `brightness(${Math.min(12, gain)})`
    out.drawImage(this.frame, 0, 0, ow, oh)
    out.restore()
    // sensor noise grows with ISO (amplified signal and noise alike)
    const amt = Math.min(0.55, 0.012 * Math.sqrt(p.iso / 100) * (p.iso > 800 ? 1.6 : 1))
    if (amt > 0.01) {
      out.save()
      out.globalAlpha = amt
      out.globalCompositeOperation = 'overlay'
      const n = this.noise[Math.abs(Math.floor(t * 24)) % 4]
      const pat = out.createPattern(n, 'repeat')!
      out.fillStyle = pat
      out.fillRect(0, 0, ow, oh)
      out.restore()
    }
    if (performance.now() - this.histAt > 250) {
      this.histAt = performance.now()
      this.computeHist(out)
    }
  }

  private drawLights(p: CamParams, t: number, zoom: number, sx: number, sy: number) {
    const f = this.frame.getContext('2d')!
    const s = this.scratch.getContext('2d')!
    s.clearRect(0, 0, W, H)
    const r = cocPx(p, DEPTHS.lights) / zoom
    // wire
    s.strokeStyle = p.light === 'night' || p.light === 'dusk' ? '#2a2a2a' : '#3b3b3b'
    s.lineWidth = 2
    s.beginPath()
    BULBS.forEach(([x, y], i) => (i ? s.lineTo(x, y - 6) : s.moveTo(x, y - 6)))
    s.stroke()
    const glow = p.light === 'night' ? 1 : p.light === 'dusk' ? 0.8 : 0.45
    const flick = 0.9 + 0.1 * Math.sin(t * 3)
    BULBS.forEach(([x, y]) => {
      const rad = Math.max(4, r / 2)
      const a = Math.max(0.18, Math.min(1, (5 / rad) ** 2 * 3)) * glow * flick
      s.fillStyle = `rgba(255, 214, 140, ${a})`
      s.beginPath()
      s.arc(x, y, rad, 0, Math.PI * 2)
      s.fill()
      if (rad > 6) {
        s.strokeStyle = `rgba(255, 236, 190, ${a * 0.8})`
        s.lineWidth = 1.2
        s.stroke()
      }
    })
    const wireBlur = Math.min(20, r) / 2
    f.filter = wireBlur > 0.3 ? `blur(${wireBlur * 0.6}px)` : 'none'
    f.drawImage(this.scratch, sx, sy, W / zoom, H / zoom, 0, 0, W, H)
    f.filter = 'none'
  }

  private drawCyclistLayer(p: CamParams, t: number, zoom: number, sx: number, sy: number) {
    const f = this.frame.getContext('2d')!
    const s = this.scratch.getContext('2d')!
    s.clearRect(0, 0, W, H)
    const speed = 260 // px per second at 24 mm (about 18 km/h at 12 m)
    const span = W + 240
    const x0 = ((t * speed) % span) - 120
    const smear = speed * p.shutter
    const copies = Math.min(40, Math.max(1, Math.ceil(smear / 3)))
    for (let k = 0; k < copies; k++) {
      s.globalAlpha = copies > 1 ? Math.min(1, 2.2 / copies) : 1
      drawCyclist(s, x0 - (k / Math.max(1, copies - 1)) * smear, p.light)
    }
    s.globalAlpha = 1
    const r = cocPx(p, DEPTHS.cyclist) / zoom
    f.filter = r > 0.6 ? `blur(${Math.min(20, r) / 2}px)` : 'none'
    f.drawImage(this.scratch, sx, sy, W / zoom, H / zoom, 0, 0, W, H)
    f.filter = 'none'
  }

  private small?: CanvasRenderingContext2D
  private computeHist(out: CanvasRenderingContext2D) {
    try {
      if (!this.small) {
        const c = document.createElement('canvas')
        c.width = 160
        c.height = 107
        this.small = c.getContext('2d', { willReadFrequently: true })!
      }
      const sm = this.small
      sm.drawImage(out.canvas, 0, 0, 160, 107)
      const img = sm.getImageData(0, 0, 160, 107).data
      const h = new Array(64).fill(0)
      for (let i = 0; i < img.length; i += 4) {
        const l = 0.2126 * img[i] + 0.7152 * img[i + 1] + 0.0722 * img[i + 2]
        h[Math.min(63, Math.floor(l / 4))]++
      }
      this.hist = h
    } catch {
      /* reading pixels can fail in rare privacy modes; the histogram just stays as it was */
    }
  }

  /** A sharp, correctly exposed copy of the whole scene (used by the colour chapter). */
  snapshot(light: Light) {
    const c = mk()
    const x = c.getContext('2d')!
    for (const L of LAYERS) {
      if (L.id === 'subject') {
        const s = this.scratch.getContext('2d')!
        s.clearRect(0, 0, W, H)
        drawCyclist(s, 300, light)
        x.drawImage(this.scratch, 0, 0)
      }
      x.drawImage(this.layer(L.id, light, L.draw as (c: CanvasRenderingContext2D, l: Light) => void), 0, 0)
    }
    return c
  }
}
