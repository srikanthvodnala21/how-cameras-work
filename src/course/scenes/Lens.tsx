import { useEffect, useState } from 'react'
import { Canvas, rrect, text, mono, arrow } from '../../kit/Canvas'
import { Slider, Button } from '../../kit/controls'
import { useStepClock, clamp } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'

// Per step: object distance (mm), focal length (mm), sensor distance (mm, null = in focus), autofocus sweep
const STEPS: { u: number; f: number; v: number | null; af?: boolean; parallel?: boolean }[] = [
  { u: 100000, f: 50, v: null, parallel: true },
  { u: 3000, f: 50, v: null },
  { u: 300, f: 50, v: null },
  { u: 300, f: 50, v: 52 },
  { u: 600, f: 50, v: 52, af: true },
  { u: 1500, f: 100, v: null },
]

export default function Lens({ step }: SceneProps) {
  const clock = useStepClock(step)
  const cfg = STEPS[step] ?? STEPS[0]
  const [u, setU] = useState(cfg.u)
  const [f, setF] = useState(cfg.f)
  const [v, setV] = useState<number | null>(cfg.v)
  useEffect(() => {
    setU(cfg.u)
    setF(cfg.f)
    setV(cfg.v)
  }, [step, cfg])
  const vIdeal = (u * f) / (u - f) // thin lens: 1/f = 1/u + 1/v

  return (
    <div>
      <Canvas
        height={400}
        deps={[u, f, v]}
        label="Ray diagram of a lens focusing light from an object onto a sensor"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          // autofocus: the sensor (really, the lens) hunts for the sharpest position
          let vNow = v ?? vIdeal
          let afDone = false
          if (cfg.af && v !== null) {
            const sweep = clamp(lt / 3.5, 0, 1)
            const a = vIdeal - 8
            const b = vIdeal + 8
            if (sweep < 0.6) vNow = a + (b - a) * (sweep / 0.6)
            else if (sweep < 1) vNow = b + (vIdeal - b) * ((sweep - 0.6) / 0.4)
            else {
              vNow = vIdeal
              afDone = true
            }
          }
          const axisY = h * 0.45
          const lensX = w * 0.52
          const mmPx = Math.min(4.2, (w * 0.4) / Math.max(60, vIdeal + 20)) // px per mm on the image side
          const objX = cfg.parallel ? 30 : Math.max(40, lensX - Math.min(lensX - 60, Math.log10(u / 50) * (lensX - 60) * 0.9))
          const objH = 70
          // optical axis
          ctx.strokeStyle = p.border
          ctx.setLineDash([4, 6])
          ctx.beginPath()
          ctx.moveTo(10, axisY)
          ctx.lineTo(w - 10, axisY)
          ctx.stroke()
          ctx.setLineDash([])
          // lens
          ctx.fillStyle = 'rgba(147,197,253,0.35)'
          ctx.strokeStyle = '#60a5fa'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.ellipse(lensX, axisY, 14, 110, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
          text(ctx, `lens, f = ${f} mm`, lensX, axisY - 124, p.text, 11.5, 'center', 650)
          // focal points
          for (const s of [-1, 1]) {
            const fx = lensX + s * f * mmPx
            ctx.fillStyle = p.c3
            ctx.beginPath()
            ctx.arc(fx, axisY, 4, 0, Math.PI * 2)
            ctx.fill()
            if (s > 0) text(ctx, 'F', fx, axisY + 14, p.c3, 11, 'center', 700)
          }
          // object
          if (!cfg.parallel) {
            arrow(ctx, objX, axisY, objX, axisY - objH, p.good, 3, 10)
            text(ctx, `object ${u >= 10000 ? (u / 1000).toFixed(0) + ' m' : u >= 1000 ? (u / 1000).toFixed(1) + ' m' : u + ' mm'} away`, objX, axisY + 18, p.muted, 10.5)
          } else text(ctx, 'light from a very distant object arrives parallel', 30, axisY - 130, p.muted, 11, 'left')
          // image point (tip)
          const m = vIdeal / u
          const imgX = lensX + vIdeal * mmPx
          const imgTipY = axisY + objH * m * (cfg.parallel ? 0 : 1)
          const sensorX = lensX + vNow * mmPx
          // rays from the tip of the object through three lens heights
          const tipY = cfg.parallel ? null : axisY - objH
          const hs = cfg.parallel ? [-80, -40, 0, 40, 80] : [-90, -objH, -30, 0, 40]
          hs.forEach((hh, i) => {
            const ly = axisY + hh
            const sy = tipY ?? ly
            const sx = cfg.parallel ? 20 : objX
            const ty = cfg.parallel ? axisY : imgTipY
            const tx = cfg.parallel ? lensX + f * mmPx : imgX
            ctx.strokeStyle = [p.c1, p.c2, p.c4, p.c5, p.c6][i]
            ctx.globalAlpha = 0.85
            ctx.lineWidth = 1.6
            ctx.beginPath()
            ctx.moveTo(sx, sy)
            ctx.lineTo(lensX, ly)
            // after the lens: head to the image point, continue to the sensor plane
            const k = (sensorX - lensX) / (tx - lensX)
            ctx.lineTo(lensX + (tx - lensX) * Math.max(k, 1.15), ly + (ty - ly) * Math.max(k, 1.15))
            ctx.stroke()
            ctx.globalAlpha = 1
          })
          // sensor
          ctx.fillStyle = p.accent
          rrect(ctx, sensorX - 3, axisY - 90, 6, 180, 2)
          ctx.fill()
          text(ctx, 'sensor', sensorX, axisY + 104, p.accent, 11, 'center', 650)
          // blur circle on the sensor
          const aperture = 70 // half-height of the lens opening in px
          const coc = Math.abs(sensorX - imgX) / Math.max(1, imgX - lensX) * aperture * 2
          if (!cfg.parallel && coc > 2) {
            ctx.strokeStyle = p.bad
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(sensorX + 10, imgTipY - coc / 2)
            ctx.lineTo(sensorX + 10, imgTipY + coc / 2)
            ctx.stroke()
            text(ctx, 'blur circle', sensorX + 16, imgTipY, p.bad, 10.5, 'left')
          }
          if (!cfg.parallel) mono(ctx, `image forms ${vIdeal.toFixed(1)} mm behind the lens`, imgX, h - 54, p.muted, 10.5)
          // focus preview
          const pw = Math.min(170, w * 0.22)
          const px = w - pw - 14
          const py = 14
          ctx.fillStyle = '#f4f1e8'
          rrect(ctx, px, py, pw, 92, 8)
          ctx.fill()
          ctx.save()
          ctx.beginPath()
          ctx.rect(px, py, pw, 92)
          ctx.clip()
          ctx.filter = `blur(${Math.min(8, coc / 9)}px)`
          ctx.fillStyle = '#16181d'
          ctx.font = '700 30px Georgia, serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText('FOCUS', px + pw / 2, py + 36)
          ctx.font = '12px Georgia, serif'
          ctx.fillText('the quick brown fox', px + pw / 2, py + 68)
          ctx.restore()
          text(ctx, coc < 3 ? 'sharp' : 'out of focus', px + pw / 2, py + 104, coc < 3 ? p.good : p.bad, 11, 'center', 650)
          if (cfg.af) {
            // contrast curve
            const cy = py + 130
            const chartW = pw
            text(ctx, 'contrast-detect autofocus', px, cy - 6, p.muted, 10, 'left')
            ctx.strokeStyle = p.border
            ctx.beginPath()
            ctx.moveTo(px, cy + 50)
            ctx.lineTo(px + chartW, cy + 50)
            ctx.stroke()
            ctx.strokeStyle = p.accent2
            ctx.lineWidth = 2
            ctx.beginPath()
            for (let i = 0; i <= 40; i++) {
              const vv = vIdeal - 8 + (i / 40) * 16
              const c = Math.exp(-((vv - vIdeal) ** 2) / 8)
              const x = px + (i / 40) * chartW
              const y = cy + 50 - c * 44
              if (i) ctx.lineTo(x, y)
              else ctx.moveTo(x, y)
            }
            ctx.stroke()
            const cx = px + ((vNow - (vIdeal - 8)) / 16) * chartW
            ctx.fillStyle = afDone ? p.good : p.warn
            ctx.beginPath()
            ctx.arc(cx, cy + 50 - Math.exp(-((vNow - vIdeal) ** 2) / 8) * 44, 5, 0, Math.PI * 2)
            ctx.fill()
            if (afDone) text(ctx, 'peak found: locked ✓', px + chartW / 2, cy + 66, p.good, 10.5, 'center', 650)
          }
        }}
      />
      <div className="grid gap-x-6 gap-y-4 border-t border-line px-4 py-4 sm:grid-cols-3">
        <Slider label="Object distance" value={Math.log10(u)} min={Math.log10(120)} max={5} step={0.01} onChange={(x) => setU(Math.round(Math.pow(10, x)))} format={(x) => { const mm = Math.pow(10, x); return mm >= 1000 ? `${(mm / 1000).toFixed(1)} m` : `${Math.round(mm)} mm` }} />
        <Slider label="Focal length" value={f} min={24} max={100} step={1} onChange={setF} unit="mm" />
        <div>
          <Slider label="Sensor position (manual focus)" value={v ?? vIdeal} min={Math.max(f, 20)} max={Math.max(f + 60, vIdeal + 20)} step={0.1} onChange={(x) => setV(x)} unit="mm" format={(x) => x.toFixed(1)} />
          <Button className="mt-2" onClick={() => setV(null)}>Snap to focus</Button>
        </div>
      </div>
    </div>
  )
}
