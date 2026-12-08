import { useEffect, useState } from 'react'
import { Canvas, rrect, text, mono } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock, phase } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'

// hole diameter (mm) chosen by each step; 0 = no hole, -1 = lens
const HOLE_BY_STEP = [0, 0.5, 0.5, 6, -1, -1]

/** Draw the outside scene (a tree and the sun) into a rectangle, optionally upside down and blurred. */
function scenery(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, flip: boolean, blur: number, bright: number) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.translate(x + w / 2, y + h / 2)
  if (flip) ctx.scale(-1, -1)
  ctx.filter = `blur(${blur}px) brightness(${bright})`
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2)
  g.addColorStop(0, '#7cc0f5')
  g.addColorStop(0.65, '#cbe6fb')
  g.addColorStop(0.66, '#6cae4f')
  g.addColorStop(1, '#4f8a3a')
  ctx.fillStyle = g
  ctx.fillRect(-w / 2, -h / 2, w, h)
  ctx.fillStyle = '#ffd34d'
  ctx.beginPath()
  ctx.arc(w * 0.28, -h * 0.28, h * 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#6b4423'
  ctx.fillRect(-w * 0.12, h * 0.02, w * 0.06, h * 0.28)
  ctx.fillStyle = '#2f8a3a'
  ctx.beginPath()
  ctx.moveTo(-w * 0.09, -h * 0.38)
  ctx.lineTo(-w * 0.3, h * 0.08)
  ctx.lineTo(w * 0.12, h * 0.08)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

export default function Pinhole({ step }: SceneProps) {
  const clock = useStepClock(step)
  const [hole, setHole] = useState(HOLE_BY_STEP[0])
  const [depth, setDepth] = useState(1)
  useEffect(() => setHole(HOLE_BY_STEP[step] ?? 0.5), [step])
  const lens = hole < 0

  return (
    <div>
      <Canvas
        height={420}
        deps={[hole, depth]}
        label="Side view of a pinhole camera: light rays from a tree pass through a small hole and form an upside-down image"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const diagramW = w * 0.64
          const groundY = h * 0.78
          // the tree outside
          const tx = diagramW * 0.12
          const top = h * 0.2
          const bottom = groundY
          ctx.fillStyle = '#6b4423'
          ctx.fillRect(tx - 6, groundY - 70, 12, 70)
          ctx.fillStyle = '#2f8a3a'
          ctx.beginPath()
          ctx.moveTo(tx, top)
          ctx.lineTo(tx - 46, groundY - 60)
          ctx.lineTo(tx + 46, groundY - 60)
          ctx.closePath()
          ctx.fill()
          ctx.fillStyle = '#ffd34d'
          ctx.beginPath()
          ctx.arc(tx + 70, top - 10, 16, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = p.border
          ctx.beginPath()
          ctx.moveTo(10, groundY)
          ctx.lineTo(diagramW * 0.4, groundY)
          ctx.stroke()
          // the box
          const bx = diagramW * 0.48
          const bw = (diagramW * 0.46) * (0.55 + depth * 0.45)
          const by = h * 0.18
          const bh = h * 0.62
          const holeY = by + bh / 2
          ctx.fillStyle = p.dark ? '#05070d' : '#1c2030'
          rrect(ctx, bx, by, bw, bh, 6)
          ctx.fill()
          const holePx = lens ? 22 : Math.max(0, hole * 3)
          ctx.fillStyle = p.surface2
          ctx.fillRect(bx - 2, by, 6, holeY - holePx / 2 - by)
          ctx.fillRect(bx - 2, holeY + holePx / 2, 6, by + bh - holeY - holePx / 2)
          if (lens) {
            ctx.fillStyle = 'rgba(147,197,253,0.55)'
            ctx.strokeStyle = '#93c5fd'
            ctx.beginPath()
            ctx.ellipse(bx + 1, holeY, 8, 34, 0, 0, Math.PI * 2)
            ctx.fill()
            ctx.stroke()
          }
          text(ctx, lens ? 'lens' : hole > 0 ? `hole ${hole} mm` : 'no hole: darkness', bx, by - 12, p.muted, 11)
          const wallX = bx + bw
          // rays from the top and bottom of the tree
          const pts: [number, number, string][] = [[tx, top + 8, '#4ade80'], [tx + 70, top - 10, '#facc15'], [tx, bottom - 4, '#d97706']]
          if (hole !== 0) {
            const reveal = phase(lt, 0.2, 2)
            pts.forEach(([ox, oy, c]) => {
              // where the ray through the hole centre lands
              const k = (wallX - bx) / (bx - ox)
              const iy = holeY + (holeY - oy) * k
              const spread = lens ? 0 : holePx * (1 + k)
              ctx.strokeStyle = c
              ctx.globalAlpha = 0.75
              ctx.lineWidth = 1.6
              const rays = lens ? [-1, -0.5, 0, 0.5, 1] : [-0.5, 0, 0.5]
              rays.forEach((r) => {
                const hy = holeY + r * (lens ? 30 : holePx / 2)
                const ey = lens ? iy : iy + r * spread
                const ex = bx + (wallX - bx) * reveal
                const yAt = hy + (ey - hy) * reveal
                ctx.beginPath()
                ctx.moveTo(ox, oy)
                ctx.lineTo(bx, hy)
                ctx.lineTo(ex, yAt)
                ctx.stroke()
              })
              ctx.globalAlpha = 1
              if (reveal > 0.98) {
                ctx.fillStyle = c
                ctx.globalAlpha = 0.85
                const r = Math.max(2.5, spread / 2)
                ctx.beginPath()
                ctx.arc(wallX - 3, iy, r, 0, Math.PI * 2)
                ctx.fill()
                ctx.globalAlpha = 1
              }
            })
          }
          text(ctx, 'back wall (screen / film / sensor)', wallX, by + bh + 16, p.muted, 10.5, 'right')
          // preview of what appears on the back wall
          const px = diagramW + 16
          const pw = w - px - 16
          const ph = Math.min(pw * 0.75, h - 120)
          const py = (h - ph) / 2 - 10
          text(ctx, 'What appears on the back wall', px + pw / 2, py - 16, p.text, 12, 'center', 650)
          ctx.fillStyle = '#000'
          ctx.fillRect(px, py, pw, ph)
          if (hole !== 0) {
            const area = lens ? 400 : hole * hole
            const bright = Math.min(1.3, 0.08 + Math.log2(1 + area) * 0.22)
            const blur = lens ? 0 : Math.min(14, hole * 1.4 * (pw / 220))
            scenery(ctx, px, py, pw, ph, true, blur, bright)
          }
          ctx.strokeStyle = p.border
          ctx.strokeRect(px, py, pw, ph)
          const label = hole === 0 ? 'No light gets in.' : lens ? 'Bright AND sharp: the lens bends all the rays back to one point.' : hole < 1.5 ? 'Sharp, but very dim: only a few rays get through.' : 'Brighter, but blurry: each point becomes a disc.'
          text(ctx, label, px + pw / 2, py + ph + 18, p.muted, 11)
          if (hole !== 0) mono(ctx, 'image is upside down', px + pw / 2, py + ph + 36, p.accent2, 10.5)
        }}
      />
      <div className="grid gap-x-6 gap-y-4 border-t border-line px-4 py-4 sm:grid-cols-2">
        <Slider label="Hole size" value={lens ? 8 : hole} min={0} max={8} step={0.25} onChange={setHole} unit="mm" format={(v) => (lens ? 'lens' : v.toFixed(2))} />
        <Slider label="Box depth (distance to the screen)" value={depth} min={0} max={1} step={0.01} onChange={setDepth} format={(v) => `${Math.round(100 + v * 100)} mm`} />
      </div>
    </div>
  )
}
