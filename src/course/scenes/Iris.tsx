import { Canvas, text, mono } from '../../kit/Canvas'

/** Seven-bladed iris drawn for an f-number, with the light it lets in relative to f/1.4. */
export function Iris({ n, focal = 50, height = 150 }: { n: number; focal?: number; height?: number }) {
  return (
    <Canvas
      height={height}
      animate={false}
      deps={[n, focal]}
      label={`Aperture iris at f/${n}`}
      draw={({ ctx, w, h, p }) => {
        const cx = Math.min(110, w * 0.2)
        const cy = h / 2
        const R = h * 0.42
        const r = R * (1.4 / n) * 0.95
        // lens barrel
        ctx.fillStyle = '#1b1d24'
        ctx.beginPath()
        ctx.arc(cx, cy, R + 8, 0, Math.PI * 2)
        ctx.fill()
        // light through the opening
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        g.addColorStop(0, '#fff7d6')
        g.addColorStop(1, '#fcd34d')
        ctx.fillStyle = g
        ctx.beginPath()
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2 - Math.PI / 2
          const x = cx + Math.cos(a) * r
          const y = cy + Math.sin(a) * r
          if (k) ctx.lineTo(x, y)
          else ctx.moveTo(x, y)
        }
        ctx.closePath()
        ctx.fill()
        // blades
        ctx.strokeStyle = '#3a3e4a'
        ctx.lineWidth = 1.5
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2 - Math.PI / 2
          ctx.beginPath()
          ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
          ctx.lineTo(cx + Math.cos(a + 0.9) * (R + 6), cy + Math.sin(a + 0.9) * (R + 6))
          ctx.stroke()
        }
        const x0 = cx + R + 34
        const light = (1.4 / n) ** 2
        text(ctx, `f/${n}`, x0, cy - 40, p.text, 22, 'left', 700)
        mono(ctx, `opening diameter = ${focal} mm ÷ ${n} = ${(focal / n).toFixed(1)} mm`, x0, cy - 8, p.muted, 11.5, 'left')
        mono(ctx, `light let in: ${light >= 0.99 ? '100%' : light >= 0.1 ? Math.round(light * 100) + '%' : (light * 100).toFixed(1) + '%'} of f/1.4`, x0, cy + 14, p.accent2, 11.5, 'left')
        // light bar
        const bw = Math.min(320, w - x0 - 20)
        ctx.fillStyle = p.surface2
        ctx.fillRect(x0, cy + 32, bw, 10)
        ctx.fillStyle = p.warn
        ctx.fillRect(x0, cy + 32, Math.max(2, bw * light), 10)
      }}
    />
  )
}
