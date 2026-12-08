# How Cameras Work

From a hole in a box to the computer in your pocket: see how light becomes a photograph.

Every chapter is a live camera you can operate. Change ISO, aperture, shutter speed, focus and zoom and watch a real-time simulated photo react, with a histogram and exposure meter, just like on a real camera.

**Live site:** https://srikanthvodnala21.github.io/how-cameras-work/

![Home page](docs/screenshots/home.png)

## What is inside

- **8 animated chapters**, each built around one large interactive scene.
- **48 narrated steps**: press *Auto-play* and each step re-poses the animation to show exactly what the text describes, or step through at your own pace.
- **Hands-on controls** in every scene (sliders, toggles, clickable diagrams) to experiment freely.
- A **deep dive** and **key points** for every chapter, plus **24 quiz questions** with explanations.
- **Progress tracking** saved in your browser (no account, no tracking), **dark and light themes**, keyboard-friendly controls, reduced-motion support and a responsive layout for phones and tablets.

## Chapters

| # | Chapter | What you will see |
|---|---|---|
| 1 | **A Hole in a Box: the First Camera** | Light through a tiny hole paints an upside-down picture. Every camera since is this idea, improved. |
| 2 | **Lenses and Focus** | How glass bends light to a point, why you must focus, and how autofocus finds the sharpest spot. |
| 3 | **Aperture: Light and Depth of Field** | The adjustable opening that controls how much light gets in and how much of the scene is sharp. |
| 4 | **Shutter Speed: Freezing and Showing Motion** | How long the sensor sees the scene, and how that time turns movement into sharpness or streaks. |
| 5 | **The Sensor, Photons and ISO** | Millions of light buckets count photons. Why low light means noise, and what ISO really does. |
| 6 | **How a Sensor Sees Colour** | The Bayer mosaic, demosaicing, white balance and the processing pipeline behind every JPEG. |
| 7 | **Focal Length, Zoom and Sensor Size** | Wide angle versus telephoto, angle of view, and why a phone’s 7 mm lens acts like a 26 mm one. |
| 8 | **The Exposure Triangle: Free Camera Lab** | Aperture, shutter and ISO together. Complete six photo missions with every control unlocked. |

## Screenshots

| | |
|---|---|
| ![Chapter scene](docs/screenshots/chapter-a.png) | ![Chapter scene, light theme](docs/screenshots/chapter-b.png) |

## Run it locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build into dist/
npm run preview    # serve the production build
```

## How it is built

- **React + TypeScript + Vite**, styled with **Tailwind CSS**, page transitions with **Motion**.
- Every scene is hand-drawn on an HTML **canvas** with a small animation kit (`src/kit`): a DPR-aware `Canvas` that pauses when off screen, a step clock that replays a scene when the narration step changes, and an animated sequence-diagram renderer.
- Course content lives in `src/course/index.ts` (chapters, narration, deep dives, quizzes); scenes live in `src/course/scenes/` and load on demand.
- Hash-based routing, so the static build works on GitHub Pages without any server configuration.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which type-checks, builds and publishes `dist/` to GitHub Pages.

## Contributing

Ideas, corrections and new scenes are welcome. Fork the repository, create a branch, run `npm run build` to make sure everything type-checks, and open a pull request with a screenshot of any visual change.

## License

[MIT](LICENSE)
