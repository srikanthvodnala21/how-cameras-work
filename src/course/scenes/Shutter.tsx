import { useCallback, useState } from 'react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { CameraSim, fmtShutter } from '../sim/CameraSim'
import type { SceneProps } from '../../kit/types'
import type { CamParams } from '../sim/render'

const PRESETS: Partial<CamParams>[] = [
  { shutter: 1 / 125, aperture: 11, iso: 400, focus: 12, focal: 50, light: 'cloud', tripod: false },
  { shutter: 1 / 4000, iso: 400, light: 'cloud' },
  { shutter: 1 / 15, iso: 100, light: 'cloud', tripod: true },
  { shutter: 1 / 2, iso: 100, light: 'dusk', tripod: false },
  { shutter: 1 / 2, iso: 100, light: 'dusk', tripod: true },
  { shutter: 1 / 125, aperture: 11, iso: 400, light: 'cloud', tripod: true },
]

/** Focal-plane shutter: a first curtain uncovers the sensor, a second one follows and covers it again. */
function Curtains({ shutter }: { shutter: number }) {
  return (
    <Canvas
      height={140}
      label={`Focal-plane shutter at ${fmtShutter(shutter)}`}
      draw={({ ctx, w, h, t, p }) => {
        const sx = Math.min(80, w * 0.12)
        const sw = Math.min(150, w * 0.26)
        const sy = 14
        const sh = h - 28
        // slow the animation so 1/4000 s is still visible: curtain travel always takes 0.9 s on screen
        const travel = 0.9
        const ratio = Math.min(4, shutter / (1 / 250)) // exposure relative to the curtain travel time (~1/250 s)
        const gap = travel * ratio
        const cyc = travel * 2 + gap + 1.2
        const c = t % cyc
        const first = Math.min(1, Math.max(0, c / travel))
        const second = Math.min(1, Math.max(0, (c - gap) / travel))
        ctx.fillStyle = '#5b3fd0'
        ctx.globalAlpha = 0.25
        ctx.fillRect(sx, sy, sw, sh)
        ctx.globalAlpha = 1
        // first curtain moves down, uncovering; second follows
        ctx.fillStyle = '#1b1d24'
        ctx.fillRect(sx, sy + sh * first, sw, sh * (1 - first))
        ctx.fillStyle = '#30343f'
        ctx.fillRect(sx, sy, sw, sh * second)
        ctx.strokeStyle = p.border
        rrect(ctx, sx, sy, sw, sh, 4)
        ctx.stroke()
        text(ctx, 'sensor', sx + sw / 2, sy + sh + 9, p.muted, 10)
        const x0 = sx + sw + 28
        text(ctx, fmtShutter(shutter), x0, sy + 18, p.text, 20, 'left', 700)
        mono(ctx, shutter < 1 / 250 ? 'fast: the 2nd curtain chases the 1st,' : 'slow: the sensor is fully open', x0, sy + 46, p.muted, 11.5, 'left')
        mono(ctx, shutter < 1 / 250 ? 'exposing the sensor through a moving slit' : `for ${fmtShutter(shutter)} before the 2nd curtain closes`, x0, sy + 64, p.muted, 11.5, 'left')
        mono(ctx, `light gathered: ${(shutter * 125).toFixed(shutter < 1 / 125 ? 3 : 1)}× of 1/125`, x0, sy + 90, p.accent2, 11.5, 'left')
      }}
    />
  )
}

export default function Shutter({ step }: SceneProps) {
  const [p, setP] = useState<CamParams | null>(null)
  const onChange = useCallback((x: CamParams) => setP(x), [])
  return (
    <div>
      <Curtains shutter={p?.shutter ?? 1 / 125} />
      <CameraSim
        step={step}
        presets={PRESETS}
        priority={step === 5 ? null : 'shutter'}
        controls={['shutter', 'tripod', 'focus']}
        onChange={onChange}
        caption={() => (step === 5 ? 'Auto exposure off: every doubling of the shutter time doubles the light.' : 'Shutter priority: the camera adjusts the aperture so brightness stays the same and you see only the motion effects. Watch the cyclist.')}
      />
    </div>
  )
}
