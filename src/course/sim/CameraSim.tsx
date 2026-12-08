import { useEffect, useMemo, useRef, useState } from 'react'
import { Camera } from 'lucide-react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { Segmented, Slider, Toggle, Button } from '../../kit/controls'
import { PhotoRenderer, W, H, crop, cocPx, exposureStops, dofLimits, DEPTHS, LIGHT_LABEL, type CamParams, type Light } from './render'

export const APERTURES = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22]
export const SHUTTERS = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1]
export const ISOS = [100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600]
export const fmtShutter = (s: number) => (s >= 1 ? `${s} s` : `1/${Math.round(1 / s)}`)
const near = (arr: number[], v: number) => arr.reduce((b, x, i) => (Math.abs(Math.log(x / v)) < Math.abs(Math.log(arr[b] / v)) ? i : b), 0)

export type Control = 'aperture' | 'shutter' | 'iso' | 'focus' | 'focal' | 'light' | 'tripod'

export const DEFAULT: CamParams = { aperture: 2.8, shutter: 1 / 125, iso: 400, focus: 2, focal: 35, light: 'dusk', tripod: false }

/** Auto-expose: choose the shutter speed that gives a correct exposure for the other settings. */
export function autoShutter(p: CamParams) {
  const target = Math.pow(2, exposureStops({ ...p, shutter: 1 })) // stops relative to 1 s
  return SHUTTERS[near(SHUTTERS, 1 / target)]
}

/** Auto-expose with the shutter fixed: choose the aperture for a correct exposure. */
export function autoAperture(p: CamParams) {
  const s1 = exposureStops({ ...p, aperture: 1 }) // stops with f/1
  return APERTURES[near(APERTURES, Math.sqrt(Math.pow(2, s1)))]
}

export function CameraSim({
  step, presets = [], controls = ['aperture', 'shutter', 'iso', 'focus', 'focal', 'light', 'tripod'], showDof = true, caption, priority = null, onChange,
}: {
  step: number
  presets?: Partial<CamParams>[]
  controls?: Control[]
  showDof?: boolean
  caption?: (p: CamParams) => string
  /** Camera auto-exposure mode: 'aperture' priority sets the shutter, 'shutter' priority sets the aperture. */
  priority?: 'aperture' | 'shutter' | null
  onChange?: (p: CamParams) => void
}) {
  const [raw, setP] = useState<CamParams>({ ...DEFAULT, ...presets[0] })
  const p = useMemo(() => {
    if (priority === 'aperture') return { ...raw, shutter: autoShutter(raw) }
    if (priority === 'shutter') return { ...raw, aperture: autoAperture(raw) }
    return raw
  }, [raw, priority])
  useEffect(() => onChange?.(p), [p, onChange])
  const renderer = useMemo(() => new PhotoRenderer(), [])
  const [flash, setFlash] = useState(0)
  const lastStep = useRef(-1)
  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    const pre = presets[Math.min(step, presets.length - 1)]
    if (pre) setP((cur) => ({ ...cur, ...pre }))
  }, [step, presets])

  const set = (patch: Partial<CamParams>) => setP((cur) => ({ ...cur, ...patch }))
  const stops = exposureStops(p)
  const [dn, df] = dofLimits(p)
  const has = (c: Control) => controls.includes(c)

  return (
    <div>
      <div className="relative">
        <Canvas
          aspect={W / H}
          label="Simulated camera view of a café scene that responds to aperture, shutter speed, ISO, focus and focal length"
          draw={({ ctx, w, h, t, p: pal }) => {
            renderer.render(ctx, w, h, p, t)
            // shutter flash after "take photo"
            if (flash && performance.now() - flash < 260) {
              ctx.fillStyle = `rgba(0,0,0,${1 - (performance.now() - flash) / 260})`
              ctx.fillRect(0, 0, w, h)
            }
            // HUD: settings bar
            const bh = 30
            ctx.fillStyle = 'rgba(0,0,0,0.55)'
            ctx.fillRect(0, h - bh, w, bh)
            const items = [fmtShutter(p.shutter), `f/${p.aperture}`, `ISO ${p.iso}`, `${Math.round(p.focal)} mm`, `focus ${p.focus >= 99 ? '∞' : p.focus.toFixed(1) + ' m'}`]
            items.forEach((s, i) => mono(ctx, s, 16 + i * Math.min(110, (w - 200) / 5), h - bh / 2, '#fff', 12.5, 'left'))
            // exposure meter −3 … +3
            const mx = w - 170
            const my = h - bh / 2
            ctx.strokeStyle = 'rgba(255,255,255,0.7)'
            ctx.lineWidth = 1
            for (let k = -3; k <= 3; k++) {
              const x = mx + (k + 3) * 22
              ctx.beginPath()
              ctx.moveTo(x, my - (k === 0 ? 7 : 4))
              ctx.lineTo(x, my + (k === 0 ? 7 : 4))
              ctx.stroke()
            }
            const sv = Math.max(-3.3, Math.min(3.3, stops))
            ctx.fillStyle = Math.abs(stops) < 0.5 ? '#34d399' : Math.abs(stops) < 1.5 ? '#fbbf24' : '#fb7185'
            ctx.beginPath()
            ctx.moveTo(mx + (sv + 3) * 22, my - 2)
            ctx.lineTo(mx + (sv + 3) * 22 - 5, my - 10)
            ctx.lineTo(mx + (sv + 3) * 22 + 5, my - 10)
            ctx.fill()
            mono(ctx, `${stops >= 0 ? '+' : ''}${stops.toFixed(1)} EV`, mx + 66, my + 9, '#fff', 9.5)
            // histogram
            const hw = Math.min(150, w * 0.22)
            const hh = 56
            const hx = w - hw - 10
            const hy = 10
            ctx.fillStyle = 'rgba(0,0,0,0.5)'
            rrect(ctx, hx, hy, hw, hh, 6)
            ctx.fill()
            const hist = renderer.hist
            const max = Math.max(1, ...hist.slice(1, 63)) * 1.1
            ctx.fillStyle = 'rgba(255,255,255,0.85)'
            hist.forEach((v, i) => {
              const bhh = Math.min(hh - 8, (v / max) * (hh - 8))
              ctx.fillRect(hx + 4 + (i / 64) * (hw - 8), hy + hh - 4 - bhh, (hw - 8) / 64 + 0.3, bhh)
            })
            const total = hist.reduce((a, b) => a + b, 0) || 1
            if (hist[63] / total > 0.04) text(ctx, 'highlights clipped', hx + hw - 4, hy + hh + 10, '#fb7185', 10, 'right', 650)
            if (hist[0] / total > 0.08) text(ctx, 'shadows crushed', hx + 4, hy + hh + 10, '#93c5fd', 10, 'left', 650)
            // focus confirmation box around the flowers
            const cr = crop(p.focal)
            const sharp = cocPx(p, DEPTHS.subject) < 3
            const fx = ((610 - cr.sx) / cr.sw) * w
            const fy = ((330 - cr.sy) / cr.sh) * h
            ctx.strokeStyle = sharp ? '#34d399' : 'rgba(255,255,255,0.55)'
            ctx.lineWidth = 2
            const s = 26
            ctx.beginPath()
            for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
              ctx.moveTo(fx + dx * s, fy + dy * s - dy * 8)
              ctx.lineTo(fx + dx * s, fy + dy * s)
              ctx.lineTo(fx + dx * s - dx * 8, fy + dy * s)
            }
            ctx.stroke()
            void pal
          }}
        />
      </div>
      {showDof && (
        <Canvas
          height={86}
          animate={false}
          deps={[p.aperture, p.focus, p.focal]}
          label="Top-down depth of field diagram"
          draw={({ ctx, w, h, p: pal }) => {
            const L = 54
            const R = w - 16
            const X = (d: number) => L + ((Math.log10(Math.min(500, d)) - Math.log10(0.5)) / (Math.log10(500) - Math.log10(0.5))) * (R - L)
            const y = h / 2 + 6
            ctx.fillStyle = pal.surface2
            ctx.fillRect(0, 0, w, h)
            text(ctx, 'sharp zone', 8, 14, pal.muted, 10, 'left', 650)
            // camera
            ctx.fillStyle = pal.text
            rrect(ctx, 10, y - 9, 26, 18, 4)
            ctx.fill()
            ctx.beginPath()
            ctx.arc(38, y, 6, 0, Math.PI * 2)
            ctx.fill()
            // DOF band
            const x1 = X(Math.max(0.5, dn))
            const x2 = df === Infinity ? R : X(df)
            ctx.fillStyle = pal.good
            ctx.globalAlpha = 0.25
            ctx.fillRect(x1, y - 16, Math.max(2, x2 - x1), 32)
            ctx.globalAlpha = 1
            ctx.strokeStyle = pal.good
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(X(p.focus), y - 20)
            ctx.lineTo(X(p.focus), y + 20)
            ctx.stroke()
            ctx.strokeStyle = pal.border
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(L, y)
            ctx.lineTo(R, y)
            ctx.stroke()
            const objs: [string, number][] = [['cup', DEPTHS.fore], ['flowers', DEPTHS.subject], ['lights', DEPTHS.lights], ['cyclist', DEPTHS.cyclist], ['trees', DEPTHS.trees], ['city', DEPTHS.city]]
            objs.forEach(([n, d], i) => {
              const x = X(d)
              const inZone = d >= dn && d <= df
              ctx.fillStyle = inZone ? pal.good : pal.muted
              ctx.beginPath()
              ctx.arc(x, y, 4, 0, Math.PI * 2)
              ctx.fill()
              text(ctx, `${n} ${d} m`, x, i % 2 ? y + 26 : y - 24, inZone ? pal.text : pal.muted, 10)
            })
            text(ctx, `${dn.toFixed(2)} m → ${df === Infinity ? '∞' : df.toFixed(2) + ' m'}`, w - 12, 14, pal.good, 10.5, 'right', 650)
          }}
        />
      )}
      <div className="grid gap-x-6 gap-y-4 border-t border-line px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
        {has('aperture') && (
          <Slider label="Aperture (f-number)" value={near(APERTURES, p.aperture)} min={0} max={APERTURES.length - 1} step={1} onChange={(i) => set({ aperture: APERTURES[i] })} format={(i) => `f/${APERTURES[i]}` + (priority === 'shutter' ? ' (auto)' : '')} hint="Smaller f-number = wider opening = more light, shallower depth of field" />
        )}
        {has('shutter') && (
          <Slider label="Shutter speed" value={near(SHUTTERS, p.shutter)} min={0} max={SHUTTERS.length - 1} step={1} onChange={(i) => set({ shutter: SHUTTERS[i] })} format={(i) => fmtShutter(SHUTTERS[i]) + (priority === 'aperture' ? ' (auto)' : '')} hint="Longer = more light and more motion blur" />
        )}
        {has('iso') && (
          <Slider label="ISO" value={near(ISOS, p.iso)} min={0} max={ISOS.length - 1} step={1} onChange={(i) => set({ iso: ISOS[i] })} format={(i) => String(ISOS[i])} hint="Higher = brighter image, more noise" />
        )}
        {has('focus') && (
          <Slider label="Focus distance" value={Math.log10(p.focus)} min={Math.log10(0.5)} max={2} step={0.01} onChange={(v) => set({ focus: Math.pow(10, v) })} format={(v) => (Math.pow(10, v) >= 99 ? '∞' : `${Math.pow(10, v).toFixed(Math.pow(10, v) < 10 ? 1 : 0)} m`)} />
        )}
        {has('focal') && (
          <Slider label="Focal length (zoom)" value={p.focal} min={24} max={200} step={1} onChange={(v) => set({ focal: v })} unit="mm" format={(v) => String(Math.round(v))} />
        )}
        {has('light') && (
          <div>
            <div className="mb-1.5 text-sm text-muted">Scene light</div>
            <Segmented<Light> size="sm" value={p.light} onChange={(l) => set({ light: l })} options={(['sun', 'cloud', 'dusk', 'night'] as Light[]).map((l) => ({ value: l, label: LIGHT_LABEL[l] }))} />
          </div>
        )}
        {has('tripod') && (
          <div className="flex flex-wrap items-center gap-3">
            <Toggle label="On a tripod" checked={p.tripod} onChange={(v) => set({ tripod: v })} />
            {!priority && <Button onClick={() => set({ shutter: autoShutter(p) })} title="Pick the shutter speed for a correct exposure">Auto shutter</Button>}
            <Button onClick={() => setFlash(performance.now())} title="Take photo"><Camera size={15} /> Snap</Button>
          </div>
        )}
      </div>
      {caption && <div className="border-t border-line px-4 py-3 text-sm text-muted">{caption(p)}</div>}
    </div>
  )
}
