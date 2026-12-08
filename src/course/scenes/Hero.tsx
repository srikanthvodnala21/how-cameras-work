import { Canvas, rrect, text } from '../../kit/Canvas'
import type { SceneProps } from '../../kit/types'

/** Cut-away camera: light enters the lens, the iris breathes, the shutter fires and the sensor lights up. */
export default function Hero(_: SceneProps) {
  return (
    <Canvas
      height={330}
      label="Animated cut-away of a camera with light passing through the lens, aperture and shutter to the sensor"
      draw={({ ctx, w, h, t, p }) => {
        const cy = h / 2
        const bodyX = w * 0.42
        const bodyW = w * 0.4
        // body
        ctx.fillStyle = p.dark ? '#1a1c22' : '#2a2d36'
        rrect(ctx, bodyX, cy - 95, bodyW, 190, 18)
        ctx.fill()
        rrect(ctx, bodyX + bodyW * 0.15, cy - 120, bodyW * 0.3, 30, 8)
        ctx.fill()
        // lens barrel
        ctx.fillStyle = p.dark ? '#262932' : '#3a3e4a'
        rrect(ctx, bodyX - w * 0.2, cy - 70, w * 0.2 + 8, 140, 10)
        ctx.fill()
        // glass elements
        const lensXs = [bodyX - w * 0.17, bodyX - w * 0.1, bodyX - w * 0.04]
        lensXs.forEach((x, i) => {
          ctx.fillStyle = 'rgba(147,197,253,0.45)'
          ctx.strokeStyle = '#93c5fd'
          ctx.beginPath()
          ctx.ellipse(x, cy, 7 + i, 58 - i * 6, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        })
        // iris breathing
        const ap = 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.9))
        const irisX = bodyX - w * 0.07
        ctx.fillStyle = '#0b0c10'
        ctx.fillRect(irisX - 3, cy - 62, 6, 62 * (1 - ap))
        ctx.fillRect(irisX - 3, cy + 62 * ap, 6, 62 * (1 - ap))
        // sensor
        const sensX = bodyX + bodyW * 0.72
        // shutter fires every 2.4 s
        const c = t % 2.4
        const open = c > 1.6 && c < 2.0
        ctx.fillStyle = open ? '#fcd34d' : '#4c1d95'
        ctx.fillRect(sensX, cy - 50, 8, 100)
        ctx.fillStyle = '#111'
        if (!open) ctx.fillRect(sensX - 10, cy - 52, 6, 104)
        // light rays from a scene point
        const src = [20, cy - 70]
        const cols = [p.accent, p.accent2, p.c3]
        for (let k = 0; k < 3; k++) {
          const yLens = cy + (k - 1) * 46 * ap
          ctx.strokeStyle = cols[k]
          ctx.globalAlpha = 0.85
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(src[0], src[1] + k * 70)
          ctx.lineTo(lensXs[0], yLens)
          ctx.lineTo(open ? sensX : sensX - 10, cy + (open ? 20 : 20) - k * 20 + (1 - k) * 0)
          ctx.stroke()
          // travelling photons
          const f = (t * 0.8 + k * 0.33) % 1
          const px = f < 0.5 ? src[0] + (lensXs[0] - src[0]) * (f * 2) : lensXs[0] + (sensX - lensXs[0]) * ((f - 0.5) * 2)
          const py = f < 0.5 ? src[1] + k * 70 + (yLens - src[1] - k * 70) * (f * 2) : yLens + (cy + 20 - k * 20 - yLens) * ((f - 0.5) * 2)
          ctx.globalAlpha = 1
          ctx.fillStyle = '#fde68a'
          ctx.beginPath()
          ctx.arc(px, py, 3, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
        text(ctx, 'lens', lensXs[1], cy + 88, p.muted, 11)
        text(ctx, 'aperture', irisX, cy - 84, p.muted, 11)
        text(ctx, open ? 'shutter open!' : 'shutter', sensX - 8, cy - 64, open ? p.warn : p.muted, 11, 'center', open ? 700 : 500)
        text(ctx, 'sensor', sensX + 4, cy + 66, p.muted, 11)
        // the captured photo pops up
        if (c > 1.9) {
          const a = Math.min(1, (c - 1.9) * 4)
          ctx.globalAlpha = a
          ctx.fillStyle = '#fff'
          rrect(ctx, w - 110, 20, 90, 66, 6)
          ctx.fill()
          const g = ctx.createLinearGradient(0, 26, 0, 80)
          g.addColorStop(0, '#7cc0f5')
          g.addColorStop(1, '#4f8a3a')
          ctx.fillStyle = g
          ctx.fillRect(w - 104, 26, 78, 50)
          ctx.globalAlpha = 1
        }
      }}
    />
  )
}
