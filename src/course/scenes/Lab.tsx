import { CameraSim } from '../sim/CameraSim'
import type { SceneProps } from '../../kit/types'
import type { CamParams } from '../sim/render'

// Each step sets up a mission; the narration explains the goal.
const PRESETS: Partial<CamParams>[] = [
  { aperture: 8, shutter: 1 / 500, iso: 100, focus: 2, focal: 35, light: 'dusk', tripod: false },
  { aperture: 16, shutter: 1 / 30, iso: 100, focus: 12, focal: 50, light: 'cloud', tripod: false },
  { aperture: 8, shutter: 1 / 125, iso: 200, focus: 2, focal: 85, light: 'cloud', tripod: false },
  { aperture: 4, shutter: 1 / 60, iso: 400, focus: 2, focal: 35, light: 'night', tripod: false },
  { aperture: 2.8, shutter: 1 / 4000, iso: 100, focus: 2, focal: 24, light: 'sun', tripod: true },
  { aperture: 2.8, shutter: 1 / 250, iso: 6400, focus: 2, focal: 35, light: 'night', tripod: false },
]

export default function Lab({ step }: SceneProps) {
  return <CameraSim step={step} presets={PRESETS} />
}
