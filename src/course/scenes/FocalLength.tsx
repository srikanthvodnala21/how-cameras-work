import { useCallback, useState } from 'react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { CameraSim } from '../sim/CameraSim'
import type { SceneProps } from '../../kit/types'
import type { CamParams } from '../sim/render'

const PRESETS: Partial<CamParams>[] = [
  { focal: 24, aperture: 8, focus: 3, iso: 100, light: 'cloud', tripod: true },
  { focal: 50 },
  { focal: 105 },
  { focal: 200, aperture: 4, focus: 2 },
  { focal: 50, aperture: 8, focus: 3 },
  { focal: 35, aperture: 2.8, focus: 2 },
]
const OBJECTS: [string, number, number][] = [['cup', 0.9, -0.45], ['flowers', 2, 0.1], ['lights', 6, -0.2], ['cyclist', 12, -0.6], ['trees', 30, 0.5], ['city', 150, 0]]

function TopDown({ focal, step }: { focal: number; step: number }) {
  return (
    <Canvas
      height={170}
      animate={false}
      deps={[focal, step]}
      label={`Top-down view of the field of view at ${focal} mm`}
      draw={({ ctx, w, h, p }) => {
        if (step === 4) {
          // sensor sizes
          const sizes: [string, number, number, string, number][] = [['Full frame', 36, 24, p.accent, 1], ['APS-C', 23.6, 15.6, p.c2, 1.5], ['Micro 4/3', 17.3, 13, p.c5, 2], ['Phone (main)', 9.8, 7.3, p.c6, 3.7]]
          const k = Math.min(3.2, (h - 50) / 24)
          let x = 20
          sizes.forEach(([n, sw, sh, c, crop]) => {
            ctx.strokeStyle = c
            ctx.lineWidth = 2
            ctx.fillStyle = c + '22'
            rrect(ctx, x, h - 30 - sh * k, sw * k, sh * k, 3)
            ctx.fill()
            ctx.stroke()
            text(ctx, n, x + (sw * k) / 2, h - 16, p.text, 11, 'center', 650)
            text(ctx, crop === 1 ? 'reference' : `crop ×${crop}`, x + (sw * k) / 2, h - 36 - sh * k - 8, p.muted, 10)
            x += sw * k + 26
          })
          mono(ctx, `A ${focal} mm lens on APS-C frames like ${Math.round(focal * 1.5)} mm on full frame`, x + 10, h / 2 - 10, p.accent2, 11.5, 'left')
          mono(ctx, 'A phone’s 6.9 mm lens frames like ~26 mm on full frame', x + 10, h / 2 + 10, p.muted, 11.5, 'left')
          return
        }
        const cx = 30
        const cy = h / 2
        const X = (d: number) => cx + 30 + (Math.log10(d / 0.5) / Math.log10(400)) * (w - 90)
        const half = Math.atan(18 / focal) // half the horizontal angle of view for a 36 mm wide sensor
        // cone
        ctx.fillStyle = p.accent + '22'
        ctx.strokeStyle = p.accent
        ctx.lineWidth = 1.5
        // draw the cone in "angle space": the vertical axis shows angle, which keeps it readable on a log distance axis
        const ang = (a: number) => cy - (a / 0.75) * (h * 0.45)
        ctx.beginPath()
        ctx.moveTo(cx + 20, cy)
        ctx.lineTo(w - 20, ang(half))
        ctx.lineTo(w - 20, ang(-half))
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.fillStyle = p.text
        rrect(ctx, cx - 14, cy - 10, 24, 20, 4)
        ctx.fill()
        OBJECTS.forEach(([n, d, lat]) => {
          const a = Math.atan2(lat * Math.min(d, 6) * 0.25, d) // lateral offset in metres, shown as an angle
          const inView = Math.abs(a) < half
          const x = X(d)
          const y = ang(a)
          ctx.fillStyle = inView ? p.good : p.muted
          ctx.beginPath()
          ctx.arc(x, y, 5, 0, Math.PI * 2)
          ctx.fill()
          text(ctx, `${n} (${d} m)`, x, y - 12, inView ? p.text : p.muted, 10.5)
        })
        mono(ctx, `${focal} mm → horizontal angle of view ${((2 * half * 180) / Math.PI).toFixed(0)}°`, w - 20, 14, p.accent2, 11.5, 'right')
      }}
    />
  )
}

export default function FocalLength({ step }: SceneProps) {
  const [p, setP] = useState<CamParams | null>(null)
  const onChange = useCallback((x: CamParams) => setP(x), [])
  return (
    <div>
      <TopDown focal={Math.round(p?.focal ?? 24)} step={step} />
      <CameraSim step={step} presets={PRESETS} priority="aperture" controls={['focal', 'aperture', 'focus']} onChange={onChange} showDof={false} />
    </div>
  )
}
