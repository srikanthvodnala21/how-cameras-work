import { useCallback, useState } from 'react'
import { CameraSim } from '../sim/CameraSim'
import { Iris } from './Iris'
import type { SceneProps } from '../../kit/types'
import type { CamParams } from '../sim/render'

const PRESETS: Partial<CamParams>[] = [
  { aperture: 5.6, shutter: 1 / 125, iso: 400, focus: 2, focal: 50, light: 'dusk', tripod: true },
  { aperture: 2.8, shutter: 1 / 125, iso: 400 },
  { aperture: 2.8, focal: 50 },
  { aperture: 1.4, focus: 2, focal: 85 },
  { aperture: 16, focus: 4, focal: 35 },
  { aperture: 1.4, focus: 1.2, focal: 50 },
]

export default function Aperture({ step }: SceneProps) {
  const [p, setP] = useState<CamParams | null>(null)
  const onChange = useCallback((x: CamParams) => setP(x), [])
  return (
    <div>
      <Iris n={p?.aperture ?? 5.6} focal={Math.round(p?.focal ?? 50)} />
      <CameraSim
        step={step}
        presets={PRESETS}
        priority={step >= 3 ? 'aperture' : null}
        controls={['aperture', 'focus', 'focal']}
        onChange={onChange}
        caption={(x) => (step >= 3 ? `Aperture priority: the camera picks ${x.shutter >= 1 ? x.shutter + ' s' : '1/' + Math.round(1 / x.shutter)} automatically, so only the depth of field changes.` : 'Shutter and ISO are fixed: opening the aperture brightens the picture, closing it darkens it.')}
      />
    </div>
  )
}
