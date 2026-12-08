import { useEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider, Button, Toggle } from '../../kit/controls'
import { rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'

// Per step: photons per bright pixel per exposure, ISO gain, big pixels
const STEPS = [
  { photons: 0, iso: 100, big: false },
  { photons: 60, iso: 100, big: false },
  { photons: 200, iso: 100, big: false },
  { photons: 14, iso: 100, big: false },
  { photons: 14, iso: 1600, big: false },
  { photons: 14, iso: 1600, big: true },
]

/** Brightness of the scene at (u, v) in 0..1: a simple sun-and-hill picture. */
function scene(u: number, v: number) {
  const sun = Math.hypot(u - 0.72, v - 0.3) < 0.14 ? 1 : 0
  const hill = v > 0.62 + 0.08 * Math.sin(u * 7) ? 0.3 : 0
  const sky = 0.55 - v * 0.35
  return Math.min(1, Math.max(sun, hill || sky))
}

export default function Sensor({ step }: SceneProps) {
  const cfg = STEPS[step] ?? STEPS[0]
  const [photons, setPhotons] = useState(cfg.photons)
  const [iso, setIso] = useState(cfg.iso)
  const [big, setBig] = useState(cfg.big)
  const [run, setRun] = useState(0)
  useEffect(() => {
    setPhotons(cfg.photons)
    setIso(cfg.iso)
    setBig(cfg.big)
    setRun((r) => r + 1)
  }, [step, cfg])
  const cols = big ? 12 : 24
  const rows = big ? 8 : 16
  const sim = useRef({ key: '', counts: new Float64Array(0), t0: -1, drops: [] as { x: number; y: number; vy: number; c: number }[], R: rng(1) })

  return (
    <div>
      <Canvas
        height={430}
        label="Photons falling into the photosites of a camera sensor, and the image read out from the counts"
        draw={({ ctx, w, h, t, dt, p }) => {
          const s = sim.current
          const key = `${run}|${cols}|${photons}`
          if (s.key !== key) {
            s.key = key
            s.counts = new Float64Array(cols * rows)
            s.t0 = t
            s.drops = []
            s.R = rng(run * 31 + cols)
          }
          const EXPOSE = 3.2 // seconds of animation for the exposure
          const el = t - s.t0
          const open = el < EXPOSE && photons > 0
          // area per pixel: big pixels have 4× the area, so they catch 4× the photons
          const area = big ? 4 : 1
          const gw = Math.min(w * 0.46, (h - 70) * 1.5)
          const gh = gw / 1.5
          const gx = 16
          const gy = 44
          const cw = gw / cols
          const ch = gh / rows
          if (open) {
            // expected photons this frame per pixel = photons × brightness × area × dt / EXPOSE (Poisson ≈ Bernoulli for small values)
            for (let i = 0; i < cols * rows; i++) {
              const u = ((i % cols) + 0.5) / cols
              const v = (Math.floor(i / cols) + 0.5) / rows
              let lam = (photons * scene(u, v) * area * dt) / EXPOSE
              while (lam > 0) {
                if (s.R() < Math.min(1, lam)) {
                  s.counts[i]++
                  if (s.drops.length < 260 && s.R() < 0.35) s.drops.push({ x: gx + (i % cols + s.R()) * cw, y: gy - 30 - s.R() * 20, vy: 260 + s.R() * 80, c: Math.floor(i / cols) })
                }
                lam -= 1
              }
            }
          }
          // falling photons (decorative, one in three counted photons is drawn)
          s.drops = s.drops.filter((d) => {
            d.y += d.vy * dt
            const target = gy + (d.c + 0.5) * ch
            if (d.y > target) return false
            glowDot(ctx, d.x, d.y, 1.8, '#fde68a')
            return true
          })
          text(ctx, open ? 'shutter open: photons arriving…' : photons > 0 ? 'exposure finished' : 'each square is one photosite (a light bucket)', gx, 22, open ? p.warn : p.muted, 11.5, 'left', 650)
          const full = photons * area * 1.05 || 1
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const x = gx + c * cw
              const y = gy + r * ch
              ctx.fillStyle = p.surface2
              ctx.fillRect(x + 0.5, y + 0.5, cw - 1, ch - 1)
              const fill = Math.min(1, s.counts[r * cols + c] / full)
              ctx.fillStyle = '#3b82f6'
              ctx.globalAlpha = 0.85
              ctx.fillRect(x + 1, y + ch - 1 - (ch - 2) * fill, cw - 2, (ch - 2) * fill)
              ctx.globalAlpha = 1
            }
          }
          text(ctx, `sensor: ${cols} × ${rows} photosites${big ? ' (4× bigger)' : ''}`, gx, gy + gh + 16, p.muted, 10.5, 'left')
          // read-out image with ISO gain and read noise
          const ox = gx + gw + 40
          const ow = Math.min(w - ox - 16, gw)
          const oh = ow / 1.5
          text(ctx, 'image read out (brightness = photon count × ISO gain)', ox, 22, p.text, 11.5, 'left', 650)
          const gain = iso / 100
          const R2 = rng(7 + Math.floor(t * 8))
          const target = 0.6 / (200 * area) // fixed scale: 200 photons per small pixel at ISO 100 is a good exposure; per-area so big pixels are not brighter
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const readNoise = (R2() - 0.5) * 3 * gain // the electronics add a little noise, which the gain amplifies too
              const v = Math.max(0, Math.min(1, (s.counts[r * cols + c] * gain + readNoise) * target * 1.3))
              const g = Math.round(v * 255)
              ctx.fillStyle = `rgb(${g},${g},${Math.min(255, g + 8)})`
              ctx.fillRect(ox + (c / cols) * ow, gy + (r / rows) * oh, ow / cols + 0.5, oh / rows + 0.5)
            }
          }
          ctx.strokeStyle = p.border
          rrect(ctx, ox, gy, ow, oh, 4)
          ctx.stroke()
          // stats
          const bright = s.counts.length ? Math.max(...Array.from(s.counts)) : 0
          const snr = Math.sqrt(Math.max(1, photons * area))
          mono(ctx, `brightest pixel caught ${bright} photons`, ox, gy + oh + 18, p.muted, 11, 'left')
          mono(ctx, `signal-to-noise ≈ √N ≈ ${snr.toFixed(1)} : 1  ${snr < 5 ? '(grainy)' : snr < 10 ? '(some grain)' : '(clean)'}`, ox, gy + oh + 36, snr < 5 ? p.bad : snr < 10 ? p.warn : p.good, 11, 'left')
          mono(ctx, `ISO ${iso}: gain ×${gain}`, ox, gy + oh + 54, p.accent2, 11, 'left')
        }}
      />
      <div className="grid items-end gap-x-6 gap-y-4 border-t border-line px-4 py-4 sm:grid-cols-2 lg:grid-cols-4">
        <Slider label="Light collected (photons for a bright pixel)" value={photons} min={0} max={300} step={1} onChange={(v) => { setPhotons(v); setRun((r) => r + 1) }} />
        <Slider label="ISO (amplification)" value={Math.log2(iso / 100)} min={0} max={6} step={1} onChange={(v) => setIso(100 * 2 ** v)} format={(v) => String(100 * 2 ** v)} />
        <Toggle label="Bigger photosites (same sensor area)" checked={big} onChange={(v) => { setBig(v); setRun((r) => r + 1) }} />
        <Button onClick={() => setRun((r) => r + 1)}><RotateCcw size={15} /> Expose again</Button>
      </div>
    </div>
  )
}
