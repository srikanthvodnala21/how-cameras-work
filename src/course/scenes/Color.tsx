import { useEffect, useMemo, useState } from 'react'
import { Canvas, rrect, text } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock, phase } from '../../kit/anim'
import { PhotoRenderer } from '../sim/render'
import type { SceneProps } from '../../kit/types'

const IW = 240
const IH = 160
type Mode = 'gray' | 'bayer' | 'raw' | 'demosaic' | 'wb' | 'pipeline'
const MODES: Mode[] = ['gray', 'bayer', 'raw', 'demosaic', 'wb', 'pipeline']

/** Colour of the Bayer filter at (x, y): RGGB. */
const filterAt = (x: number, y: number) => (y % 2 === 0 ? (x % 2 === 0 ? 0 : 1) : x % 2 === 0 ? 1 : 2)

/** Approximate RGB multipliers that a light source of colour temperature K adds (relative to daylight). */
function castFor(k: number): [number, number, number] {
  const t = (k - 6500) / 4000
  return [1 - t * 0.55, 1 - Math.abs(t) * 0.08, 1 + t * 0.75]
}

export default function Color({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'gray'
  const [kelvin, setKelvin] = useState(3000) // the light in the scene
  const [wb, setWb] = useState(6500) // what the camera assumes
  useEffect(() => {
    if (step === 4) setWb(6500)
    if (step === 5) setWb(kelvin)
  }, [step, kelvin])
  const src = useMemo(() => {
    const r = new PhotoRenderer()
    const big = r.snapshot('sun')
    const c = document.createElement('canvas')
    c.width = IW
    c.height = IH
    const x = c.getContext('2d', { willReadFrequently: true })!
    x.drawImage(big, 0, 0, IW, IH)
    return x.getImageData(0, 0, IW, IH)
  }, [])

  // build the images for each stage once per setting change
  const imgs = useMemo(() => {
    const mk = () => new ImageData(IW, IH)
    const gray = mk()
    const raw = mk()
    const demo = mk()
    const wbImg = mk()
    const cast = castFor(kelvin)
    const fix = castFor(wb)
    const S = src.data
    // sensor values under the scene light, then the camera's white-balance correction
    const lit = new Float32Array(IW * IH * 3)
    for (let i = 0; i < IW * IH; i++) for (let c = 0; c < 3; c++) lit[i * 3 + c] = (S[i * 4 + c] / 255) * cast[c]
    for (let y = 0; y < IH; y++) {
      for (let x = 0; x < IW; x++) {
        const i = y * IW + x
        const l = 0.3 * lit[i * 3] + 0.59 * lit[i * 3 + 1] + 0.11 * lit[i * 3 + 2]
        gray.data.set([l * 255, l * 255, l * 255, 255], i * 4)
        const f = filterAt(x, y)
        const v = lit[i * 3 + f] * 255
        raw.data.set([f === 0 ? v : 0, f === 1 ? v : 0, f === 2 ? v : 0, 255], i * 4)
      }
    }
    // bilinear demosaic: each missing colour = average of the neighbours that have it
    for (let y = 0; y < IH; y++) {
      for (let x = 0; x < IW; x++) {
        const out = [0, 0, 0]
        for (let c = 0; c < 3; c++) {
          let sum = 0
          let n = 0
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const xx = x + dx
              const yy = y + dy
              if (xx < 0 || yy < 0 || xx >= IW || yy >= IH) continue
              if (filterAt(xx, yy) !== c) continue
              sum += lit[(yy * IW + xx) * 3 + c]
              n++
            }
          }
          out[c] = n ? sum / n : 0
        }
        const i = (y * IW + x) * 4
        demo.data.set([out[0] * 255, out[1] * 255, out[2] * 255, 255], i)
        wbImg.data.set([Math.min(255, (out[0] / fix[0]) * 255), Math.min(255, (out[1] / fix[1]) * 255), Math.min(255, (out[2] / fix[2]) * 255), 255], i)
      }
    }
    const toCanvas = (d: ImageData) => {
      const c = document.createElement('canvas')
      c.width = IW
      c.height = IH
      c.getContext('2d')!.putImageData(d, 0, 0)
      return c
    }
    return { gray: toCanvas(gray), raw: toCanvas(raw), demo: toCanvas(demo), wb: toCanvas(wbImg) }
  }, [src, kelvin, wb])

  return (
    <div>
      <Canvas
        height={430}
        deps={[imgs, mode]}
        label="How a colour photo is made from a sensor that only measures brightness"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          ctx.imageSmoothingEnabled = mode !== 'raw' && mode !== 'bayer'
          const big = (c: HTMLCanvasElement, x: number, y: number, bw: number, label: string) => {
            const bh = (bw * IH) / IW
            ctx.drawImage(c, x, y, bw, bh)
            ctx.strokeStyle = p.border
            ctx.strokeRect(x, y, bw, bh)
            text(ctx, label, x + bw / 2, y + bh + 14, p.muted, 11)
            return bh
          }
          if (mode === 'pipeline') {
            const stages: [HTMLCanvasElement, string][] = [[imgs.raw, 'RAW mosaic'], [imgs.demo, 'demosaic'], [imgs.wb, 'white balance'], [imgs.wb, 'tone curve + sharpen'], [imgs.wb, 'JPEG']]
            const n = stages.length
            const bw = (w - 30 - (n - 1) * 26) / n
            stages.forEach(([c, label], i) => {
              const a = phase(lt, i * 0.7, i * 0.7 + 0.5)
              ctx.globalAlpha = 0.25 + 0.75 * a
              const x = 15 + i * (bw + 26)
              const y = h * 0.3
              if (i >= 3) {
                ctx.save()
                ctx.filter = i === 3 ? 'contrast(1.15) saturate(1.2)' : 'contrast(1.15) saturate(1.2)'
                big(c, x, y, bw, label)
                ctx.restore()
              } else big(c, x, y, bw, label)
              if (i < n - 1) text(ctx, '→', x + bw + 13, y + (bw * IH) / IW / 2, p.accent2, 18, 'center', 700)
              ctx.globalAlpha = 1
            })
            text(ctx, 'All of this happens in a fraction of a second, inside the camera or phone, every time you press the button.', w / 2, h * 0.3 + ((w / 5) * IH) / IW + 50, p.muted, 12)
            return
          }
          const bw = Math.min(w * 0.58, ((h - 40) * IW) / IH)
          const x0 = 14
          const y0 = 14
          const main = mode === 'gray' ? imgs.gray : mode === 'raw' || mode === 'bayer' ? imgs.raw : mode === 'demosaic' ? imgs.demo : imgs.wb
          const bh = big(main, x0, y0, bw, mode === 'gray' ? 'what a bare sensor records: brightness only' : mode === 'raw' ? 'RAW: each pixel knows one colour' : mode === 'bayer' ? 'RAW mosaic (zoom in →)' : mode === 'demosaic' ? 'after demosaicing (but tinted by the lamp light)' : 'after white balance')
          // magnifier
          const mx = x0 + bw + 24
          const mw = w - mx - 14
          const zx = 150
          const zy = 70
          const zn = mode === 'bayer' || mode === 'raw' ? 8 : 16
          const cell = Math.min(mw, h - 80) / zn
          ctx.strokeStyle = p.accent2
          ctx.lineWidth = 2
          ctx.strokeRect(x0 + (zx / IW) * bw, y0 + (zy / IH) * bh, (zn / IW) * bw, (zn / IH) * bh)
          ctx.imageSmoothingEnabled = false
          ctx.drawImage(main, zx, zy, zn, zn, mx, y0, cell * zn, cell * zn)
          ctx.imageSmoothingEnabled = true
          if (mode === 'bayer') {
            // overlay the filter colours and letters
            for (let y = 0; y < zn; y++) {
              for (let x = 0; x < zn; x++) {
                const f = filterAt(zx + x, zy + y)
                ctx.strokeStyle = ['#ef4444', '#22c55e', '#3b82f6'][f]
                ctx.lineWidth = 2
                ctx.strokeRect(mx + x * cell + 1, y0 + y * cell + 1, cell - 2, cell - 2)
                text(ctx, 'RGB'[f], mx + x * cell + cell / 2, y0 + y * cell + cell / 2, '#fff', Math.min(14, cell * 0.4), 'center', 700)
              }
            }
          }
          ctx.strokeStyle = p.border
          rrect(ctx, mx, y0, cell * zn, cell * zn, 2)
          ctx.stroke()
          const notes: Record<Mode, string> = {
            gray: 'Photosites count photons. They cannot tell red light from blue.',
            bayer: 'Half green, a quarter red, a quarter blue.',
            raw: 'Each pixel stores only the one colour its filter let through.',
            demosaic: 'Missing colours are guessed from neighbouring pixels.',
            wb: 'White balance removes the colour of the light source.',
            pipeline: '',
          }
          ctx.save()
          ctx.beginPath()
          ctx.rect(mx, 0, w - mx, h)
          ctx.clip()
          text(ctx, notes[mode], mx, y0 + cell * zn + 18, p.muted, 11, 'left')
          ctx.restore()
        }}
      />
      {(mode === 'demosaic' || mode === 'wb') && (
        <div className="grid gap-x-6 gap-y-4 border-t border-line px-4 py-4 sm:grid-cols-2">
          <Slider label="Colour of the light in the scene" value={kelvin} min={2500} max={10000} step={100} onChange={setKelvin} unit="K" format={(v) => `${v} (${v < 4000 ? 'warm lamp' : v < 7000 ? 'daylight' : 'blue shade'})`} />
          {mode === 'wb' && <Slider label="Camera white balance setting" value={wb} min={2500} max={10000} step={100} onChange={setWb} unit="K" format={(v) => `${v}${Math.abs(v - kelvin) < 300 ? ' ✓ matches' : ''}`} />}
        </div>
      )}
    </div>
  )
}
