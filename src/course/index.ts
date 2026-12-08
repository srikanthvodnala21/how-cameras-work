import { lazy } from 'react'
import type { Course } from '../kit/types'

export const COURSE: Course = {
  id: 'how-cameras-work',
  title: 'How Cameras Work',
  highlight: 'Cameras',
  tagline: 'From a hole in a box to the computer in your pocket: see how light becomes a photograph.',
  intro: 'Every chapter is a live camera you can operate. Change ISO, aperture, shutter speed, focus and zoom and watch a real-time simulated photo react, with a histogram and exposure meter, just like on a real camera.',
  heroScene: lazy(() => import('./scenes/Hero')),
  heroCaption: 'Light passes through the lens, the aperture breathes, the shutter fires, and for a moment the sensor catches the image.',
  facts: [{ value: '1', label: 'live camera simulator' }],
  chapters: [
    {
      id: 'pinhole',
      tag: 'OBSCURA',
      title: 'A Hole in a Box: the First Camera',
      summary: 'Light through a tiny hole paints an upside-down picture. Every camera since is this idea, improved.',
      minutes: 6,
      sceneTitle: 'Inside a pinhole camera',
      sceneHint: 'Change the hole size and the box depth',
      scene: lazy(() => import('./scenes/Pinhole')),
      steps: [
        { title: 'A dark box', body: 'Start with a sealed, light-tight box. Inside it is completely **dark**: no light, no picture.' },
        { title: 'Poke a tiny hole', body: 'Light travels in **straight lines**. Each point of the tree outside sends rays everywhere, but only the few that hit the tiny hole get in, and they land on one small spot on the back wall.' },
        { title: 'Upside down and back to front', body: 'Rays from the **top** of the tree pass through the hole and continue **downwards**; rays from the bottom go up. They cross at the hole, so the picture is **inverted**. Your eye and every camera do the same.' },
        { title: 'Bigger hole: brighter but blurrier', body: 'A bigger hole lets in **more light**, but now each point outside lights up a **disc** on the wall instead of a dot. The discs overlap, and the image becomes **blurry**.' },
        { title: 'The lens: bright AND sharp', body: 'Replace the hole with a **lens**. It gathers light through a big opening and **bends** all the rays from one point back together onto a single point. Bright and sharp at the same time.' },
        { title: 'Every camera is this box', body: 'A modern camera is still a dark box with an opening. Glass **lenses** sharpen the picture, an **aperture** sets the opening, a **shutter** sets the time, and a **sensor** replaces the back wall.' },
      ],
      deepDive: `The **camera obscura** ("dark room" in Latin) was described more than 2,000 years ago. Artists in the Renaissance used whole darkened rooms, with a hole in one wall, to trace scenes projected onto the opposite wall.

The pinhole camera shows the central **trade-off** in all of photography: **light versus sharpness**. A small hole is sharp but needs very long exposures, often many seconds or minutes. A big hole is bright but blurry. If the hole gets *extremely* small, a wave effect called **diffraction** spreads the light out and blurs it again. So there is a best size, which for a 100 mm-deep box is about 0.4 mm.

The **lens** breaks the trade-off. A curved piece of glass bends (refracts) light, and rays from one point that enter all over the lens surface are brought back together at one point behind it. That lets the opening be tens of millimetres wide (bright) while the image stays sharp.

The distance from the hole to the back wall matters too. A deeper box makes a **bigger**, more magnified image, but a dimmer one, because the same light is spread over a larger area. That is exactly what **focal length** is in a real lens (chapter 7).`,
      keyPoints: [
        'Light travels in straight lines, so a small hole forms an **inverted image**.',
        'Small hole: **sharp but dim**. Big hole: **bright but blurry**.',
        'A **lens** collects lots of light and still focuses it to sharp points.',
        'A deeper box gives a **bigger image**: the idea behind focal length.',
      ],
      quiz: [
        { q: 'Why is the image in a pinhole camera upside down?', options: ['The box is upside down', 'Rays travel in straight lines and cross at the hole', 'The back wall is a mirror', 'Light is attracted to the floor'], answer: 1, explain: 'Rays from the top pass through the hole and continue downwards, so top and bottom swap.' },
        { q: 'You make the pinhole bigger. What happens?', options: ['Sharper and dimmer', 'Brighter and blurrier', 'Nothing changes', 'The image turns the right way up'], answer: 1, explain: 'More light gets in, but each point becomes a disc, so the image blurs.' },
        { q: 'What does a lens add to the pinhole idea?', options: ['Colour', 'It lets a wide opening still form a sharp image', 'It flips the image upright', 'It makes the camera smaller'], answer: 1, explain: 'The lens bends rays from each point back to a single point, so a big bright opening stays sharp.' },
      ],
    },
    {
      id: 'lens-focus',
      tag: 'FOCUS',
      title: 'Lenses and Focus',
      summary: 'How glass bends light to a point, why you must focus, and how autofocus finds the sharpest spot.',
      minutes: 8,
      sceneTitle: 'Rays through a lens',
      sceneHint: 'Drag the sensor position to focus by hand',
      scene: lazy(() => import('./scenes/Lens')),
      steps: [
        { title: 'Parallel light meets at the focal point', body: 'Light from something very far away arrives in **parallel** rays. A converging lens bends them all to meet at one point: the **focal point F**. Its distance from the lens is the **focal length**, f.' },
        { title: 'A nearer object', body: 'An object 3 m away sends rays that are slightly **spreading**. They now meet a little **farther** behind the lens than F, and the image is upside down, just as in the pinhole camera.' },
        { title: 'Closer still', body: 'Bring the object to 30 cm and the image forms much farther back. This is the **lens equation**: `1/f = 1/object distance + 1/image distance`. To keep it sharp, the lens has to move away from the sensor: that is **focusing**.' },
        { title: 'Out of focus = a blur circle', body: 'If the sensor is not exactly where the rays meet, they hit it as a small **disc**, called the **circle of confusion**. Every point becomes a disc, and the picture looks soft.' },
        { title: 'Autofocus hunts for contrast', body: 'Many cameras focus by **contrast detection**: they move the lens, measure how crisp the edges are, and stop at the **peak**. Others use **phase detection**, which measures directly which way and how far to move.' },
        { title: 'A longer lens', body: 'With f = 100 mm the image forms farther back and is **bigger**: the lens magnifies more. That is what a **telephoto** lens is.' },
      ],
      deepDive: `A lens works by **refraction**: light slows down in glass, and if it enters at an angle it changes direction. A lens that is thicker in the middle (convex) bends light inwards towards the axis, more strongly near its edges, so the rays from one point come back together.

The **thin lens equation** links the three distances: **1/f = 1/u + 1/v**, where u is the distance to the object and v is the distance to the image. When u is very large, 1/u ≈ 0 and v = f. As the object comes closer, v grows. A 50 mm lens focused at 30 cm needs the image about 60 mm behind it. That is why close-up (**macro**) lenses extend far out.

Real camera lenses contain many glass **elements**. Together they act like one ideal lens while correcting **aberrations**: colour fringes (different colours bend by different amounts), distortion, and softness at the edges. Focusing usually moves just one small group of elements inside the lens, quickly and quietly.

Modern autofocus is remarkable. **Phase-detection** pixels built into the sensor compare light arriving from the left and right halves of the lens. Their offset tells the camera instantly how far out of focus it is and in which direction. Add **subject detection** (faces, eyes, animals, vehicles) and the camera can track a moving subject many times per second.`,
      keyPoints: [
        'A lens bends parallel rays to the **focal point**; its distance is the **focal length**.',
        '**1/f = 1/u + 1/v**: nearer objects focus farther behind the lens.',
        'Out-of-focus points become **blur circles** (circles of confusion).',
        'Autofocus uses **contrast** or **phase** detection to find sharp focus.',
      ],
      quiz: [
        { q: 'What is the focal length of a lens?', options: ['Its physical length', 'The distance from the lens to where parallel rays meet', 'The widest aperture', 'The distance to the subject'], answer: 1, explain: 'Parallel light (from far away) converges at the focal point, one focal length behind the lens.' },
        { q: 'An object moves closer to the camera. To stay focused, the lens must…', options: ['move closer to the sensor', 'move farther from the sensor', 'stay where it is', 'close the aperture'], answer: 1, explain: 'By 1/f = 1/u + 1/v, a smaller u gives a larger v, so the image forms farther back.' },
        { q: 'How does contrast-detection autofocus decide it is in focus?', options: ['It measures the distance with sound', 'It moves the lens until edge contrast is highest', 'It asks the user', 'It uses GPS'], answer: 1, explain: 'Sharp images have the strongest local contrast; the camera searches for that peak.' },
      ],
    },
    {
      id: 'aperture',
      tag: 'APERTURE',
      title: 'Aperture: Light and Depth of Field',
      summary: 'The adjustable opening that controls how much light gets in and how much of the scene is sharp.',
      minutes: 8,
      sceneTitle: 'The iris and the live camera',
      sceneHint: 'Watch the sharp zone (green) in the strip under the photo',
      scene: lazy(() => import('./scenes/Aperture')),
      steps: [
        { title: 'The iris', body: 'Inside the lens, overlapping metal **blades** form an adjustable hole called the **aperture**. It is written as an **f-number**: f/1.4, f/2, f/2.8, f/4, f/5.6, f/8, f/11, f/16, f/22.' },
        { title: 'Each stop doubles or halves the light', body: 'Going from f/5.6 to f/2.8 is **two stops**: four times the light. With the shutter and ISO fixed, the photo gets **brighter**. Each step on the scale lets in half (or double) the light of its neighbour.' },
        { title: 'Why the numbers are “backwards”', body: 'The f-number is **focal length ÷ opening diameter**. A 50 mm lens at f/2.8 has an 18 mm opening; at f/16 it is only 3 mm. A **small f-number means a big hole**.' },
        { title: 'Wide open: a blurry background', body: 'At **f/1.4** with an 85 mm lens, only a thin slice of the scene is sharp: the flowers. The trees, city and lights melt away. This is the classic **portrait look**. (The camera now auto-adjusts the shutter, so brightness stays the same.)' },
        { title: 'Stopped down: everything sharp', body: 'At **f/16** the sharp zone stretches from about a metre to infinity. Landscape photographers use small apertures to get both the foreground and the mountains crisp.' },
        { title: 'Bokeh', body: 'Focus close at f/1.4 and the string lights become soft **discs**. Every out-of-focus point of light takes the shape of the aperture. Photographers call the quality of this blur **bokeh**.' },
      ],
      deepDive: `The aperture does two jobs at once, and that is why choosing it matters so much.

**1. Light.** The amount of light is proportional to the **area** of the opening, so it scales with 1/N². The f-number series goes up by √2 ≈ 1.4 each time (1.4, 2, 2.8, 4…) because that **halves the area**: one **stop**. Using the f-number instead of the raw diameter means f/4 lets in the same light on *any* lens, wide or telephoto.

**2. Depth of field.** A wide opening sends light from a wide cone of angles. Points that are not at the focus distance spread into big blur circles. A narrow opening sends a thin pencil of light, so even out-of-focus points stay small. The zone that looks acceptably sharp is the **depth of field**. It is shallower with a **wider aperture**, a **longer focal length** and a **closer subject**.

The simulator computes this with real optics. The blur of each layer is its **circle of confusion**, c = f²/(N(s − f)) × |d − s|/d, converted to pixels on a 36 mm-wide sensor. The green strip shows the near and far limits for a 0.03 mm circle of confusion, the usual standard for full-frame cameras.

There is a limit at the small end too. Beyond about f/11–f/16, **diffraction** (light spreading as it squeezes through a small hole) starts to soften the whole image slightly. Most lenses are sharpest at around f/5.6–f/8, their "sweet spot".`,
      keyPoints: [
        'The **f-number** = focal length ÷ opening diameter; small number = big opening.',
        'Each **stop** (×1.4 in f-number) halves the light.',
        'Wide aperture → **shallow depth of field**, blurry background, bokeh.',
        'Small aperture → **deep depth of field**, but diffraction softens beyond ~f/11.',
      ],
      quiz: [
        { q: 'Which lets in more light: f/2 or f/8?', options: ['f/2', 'f/8', 'They are the same', 'It depends on the shutter'], answer: 0, explain: 'f/2 is a much bigger opening: four stops, or 16× more light, than f/8.' },
        { q: 'You want a portrait with a very blurry background. Which setting helps most?', options: ['f/16', 'f/1.8', 'ISO 100', 'A faster shutter'], answer: 1, explain: 'A wide aperture gives the shallowest depth of field.' },
        { q: 'A 100 mm lens is set to f/4. How wide is its opening?', options: ['4 mm', '25 mm', '100 mm', '400 mm'], answer: 1, explain: '100 mm ÷ 4 = 25 mm.' },
      ],
    },
    {
      id: 'shutter',
      tag: 'SHUTTER',
      title: 'Shutter Speed: Freezing and Showing Motion',
      summary: 'How long the sensor sees the scene, and how that time turns movement into sharpness or streaks.',
      minutes: 7,
      sceneTitle: 'The shutter and the live camera',
      sceneHint: 'Watch the cyclist and the whole frame as the time changes',
      scene: lazy(() => import('./scenes/Shutter')),
      steps: [
        { title: 'Two curtains', body: 'Most cameras use a **focal-plane shutter**: a first curtain slides away to uncover the sensor and a second curtain follows to cover it again. The time between them is the **shutter speed**, here 1/125 s.' },
        { title: 'Fast: freeze the action', body: 'At **1/4000 s** the cyclist moves less than a millimetre while the sensor is exposed, so they are frozen razor-sharp. The curtains now travel as a narrow **slit** across the sensor.' },
        { title: 'Slow: show the motion', body: 'At **1/15 s** on a tripod, everything still stays sharp, but the cyclist moves noticeably during the exposure and becomes a **motion streak**. Photographers use this on purpose for waterfalls and traffic trails.' },
        { title: 'Camera shake', body: 'Hand-holding the camera at **1/2 s** blurs **everything**: your hands move. A rule of thumb: hand-held, use at least **1/focal length** seconds (1/50 s on a 50 mm lens). Stabilisers buy a few extra stops.' },
        { title: 'A tripod fixes shake, not motion', body: 'Same 1/2 s on a tripod: the café is sharp again, but the cyclist is still a streak. **Shake** blurs the whole frame; **subject motion** blurs only what moves.' },
        { title: 'Time is light', body: 'Auto exposure is now off. Every doubling of the time (1/250 → 1/125 → 1/60) **doubles the light**, which is again one **stop**, the same unit as the aperture.' },
      ],
      deepDive: `Shutter speeds follow the same doubling pattern as apertures: 1/4000, 1/2000, 1/1000, 1/500, 1/250, 1/125, 1/60, 1/30, 1/15, 1/8, 1/4, 1/2, 1 s. Each step is **one stop** of light. That is why photographers can trade them against each other: one stop more aperture plus one stop faster shutter gives the same exposure.

The amount of **motion blur** is simply speed × time. Our cyclist crosses the frame at about 260 pixels per second, so at 1/1000 s they smear by a quarter of a pixel (sharp), and at 1/8 s by 33 pixels (a streak). The simulator draws exactly that.

A mechanical focal-plane shutter cannot open the whole sensor at once for very short times, because the curtains take a few milliseconds to travel. Above the **flash sync speed** (around 1/250 s) the second curtain starts closing before the first has finished opening. The exposure happens through a moving slit.

Phones and many modern cameras use an **electronic shutter** instead: the sensor is read out row by row. That is silent and very fast, but because the rows are captured at slightly different times, fast motion can lean or wobble. This is the **rolling shutter** effect that bends propellers and makes guitar strings look wavy.`,
      keyPoints: [
        'Shutter speed = how long the sensor collects light.',
        'Fast shutter **freezes motion**; slow shutter shows **motion blur**.',
        '**Camera shake** blurs everything: hand-hold at ≥ 1/focal-length s or use a tripod.',
        'Each halving or doubling of the time is **one stop** of light.',
      ],
      quiz: [
        { q: 'Which shutter speed best freezes a running dog?', options: ['1/2 s', '1/15 s', '1/1000 s', '2 s'], answer: 2, explain: 'Very short exposures leave no time for the subject to move.' },
        { q: 'On a tripod at 1/4 s, the buildings are sharp but a passing car is a streak. Why?', options: ['Camera shake', 'The car moved during the exposure', 'The aperture was too small', 'High ISO'], answer: 1, explain: 'The tripod removed shake; only moving subjects blur.' },
        { q: 'You change from 1/250 s to 1/60 s. How much more light?', options: ['About 2×', 'About 4× (two stops)', '60×', 'The same'], answer: 1, explain: '1/250 → 1/125 → 1/60 is two doublings: about four times the light.' },
      ],
    },
    {
      id: 'sensor-iso',
      tag: 'SENSOR & ISO',
      title: 'The Sensor, Photons and ISO',
      summary: 'Millions of light buckets count photons. Why low light means noise, and what ISO really does.',
      minutes: 8,
      sceneTitle: 'Photons filling photosites',
      sceneHint: 'Try little light, then raise ISO, then switch to bigger photosites',
      scene: lazy(() => import('./scenes/Sensor')),
      steps: [
        { title: 'A grid of light buckets', body: 'A sensor is a grid of millions of **photosites**. Each one is a tiny well that turns arriving light into electric charge. More light, more charge, brighter pixel.' },
        { title: 'Light arrives as photons', body: 'Light comes in tiny packets called **photons**. While the shutter is open they land **randomly**, like raindrops. Watch the wells fill up.' },
        { title: 'Bright areas collect more', body: 'The sun area receives many more photons than the dark hill. With plenty of light (about 200 photons in the brightest wells) the read-out picture is **clean** and well exposed.' },
        { title: 'Little light: dark and grainy', body: 'Now only ~14 photons reach the brightest wells. The picture is **dark**, and because photon arrival is random, neighbours get noticeably different counts. That randomness is **shot noise**, the grain of low-light photos.' },
        { title: 'ISO amplifies everything', body: '**ISO 1600** multiplies the signal ×16. The picture is bright again, but the **noise is amplified too**, plus a little electronic noise. ISO does not add light; it turns up the volume.' },
        { title: 'Bigger pixels, cleaner images', body: 'With **4× bigger photosites** on the same area, each one catches 4× the photons. Signal-to-noise improves by √4 = 2. That is why large sensors beat tiny phone sensors in dim light.' },
      ],
      deepDive: `Each photosite is a **photodiode**: when a photon strikes the silicon it can free an electron (the photoelectric effect, which earned Einstein his Nobel prize). During the exposure these electrons collect in the well. Afterwards the charge is measured, amplified and converted to a number by an **analog-to-digital converter**.

Photon arrival follows **Poisson statistics**. If a pixel expects N photons on average, the actual count varies by about √N. So the **signal-to-noise ratio is √N**: 100 photons gives 10:1 (fine), but 9 photons gives only 3:1 (very grainy). This **shot noise** is a property of light itself, so no engineering can remove it. The only cure is to collect **more photons**: a wider aperture, a longer exposure, or a bigger sensor.

**ISO** sets the amplifier gain. Raising it does **not** collect more light. It makes a dim signal fill the brightness range, amplifying the noise along with it. Modern sensors have so little electronic (read) noise that a high-ISO image and a brightened low-ISO image look very similar. The real issue is always the small number of photons.

Phones fight this with **computational photography**. They capture a burst of many frames in a second or two, align them and average them, collecting far more total photons than a single shot. Night mode is literally a longer exposure, assembled in software.`,
      keyPoints: [
        'A sensor is a grid of **photosites** that count photons.',
        'Photons arrive randomly: **shot noise**, with SNR ≈ √(photon count).',
        '**ISO** is amplification: brighter, but noise is amplified too.',
        '**Bigger photosites / sensors** collect more light → cleaner images.',
      ],
      quiz: [
        { q: 'What does raising ISO actually do?', options: ['Collects more photons', 'Amplifies the signal (and its noise)', 'Opens the aperture', 'Slows the shutter'], answer: 1, explain: 'ISO is gain applied after the light has been collected.' },
        { q: 'A pixel collects 25 photons on average. Its signal-to-noise ratio is about…', options: ['25:1', '5:1', '1:1', '625:1'], answer: 1, explain: 'Shot noise is √25 = 5, so SNR ≈ 25/5 = 5:1.' },
        { q: 'Why do large-sensor cameras produce cleaner low-light photos than tiny phone sensors?', options: ['They use more megapixels', 'Bigger photosites and area collect more photons', 'They have better colours', 'They use slower shutters'], answer: 1, explain: 'More photons per pixel means a higher signal-to-noise ratio.' },
      ],
    },
    {
      id: 'colour',
      tag: 'COLOUR',
      title: 'How a Sensor Sees Colour',
      summary: 'The Bayer mosaic, demosaicing, white balance and the processing pipeline behind every JPEG.',
      minutes: 7,
      sceneTitle: 'From photon counts to a colour photo',
      sceneHint: 'In the last two steps, try mismatching the light and the white balance',
      scene: lazy(() => import('./scenes/Color')),
      steps: [
        { title: 'Sensors are colour-blind', body: 'A photosite counts photons but cannot tell **red** from **blue**. On its own, a sensor would only ever make black-and-white pictures.' },
        { title: 'The Bayer filter', body: 'A mosaic of tiny **colour filters** sits on top of the sensor: in every 2×2 block, one red, one blue and **two green** (our eyes are most sensitive to green). Look at the magnified patch.' },
        { title: 'RAW: one colour per pixel', body: 'Each pixel records just the one colour its filter passes. The **RAW** file is this mosaic of red, green and blue samples.' },
        { title: 'Demosaicing', body: 'The camera estimates the two missing colours at every pixel from its **neighbours**. Smart algorithms follow edges to avoid colour fringes. Notice the photo has a strong orange **cast**: it was lit by a warm 3000 K lamp.' },
        { title: 'White balance', body: 'Different light sources have different colours, measured in **Kelvin**. **White balance** scales the red, green and blue channels so white objects look white. Set the camera to match the lamp and the cast disappears.' },
        { title: 'The pipeline', body: 'After demosaic and white balance, the camera applies a **tone curve** (contrast), **sharpening**, **noise reduction** and colour styling, then **compresses** to JPEG. All of this happens in milliseconds.' },
      ],
      deepDive: `The **Bayer filter**, invented in 1976, is still used in almost every camera. Half the photosites are green because green carries most of the **luminance** (detail) information our eyes rely on. Red and blue mostly add colour, which our eyes resolve less sharply.

**Demosaicing** is a clever guessing game. Simple bilinear interpolation (used here) averages the nearest neighbours of each colour. That works in smooth areas, but it creates colour fringes and "zipper" artefacts along sharp edges. Real cameras use edge-aware methods, and recent phones use machine-learning models.

**Colour temperature** describes light by the temperature of a glowing object of that colour. Candlelight is around 1,900 K, household bulbs about 2,700–3,000 K, midday sun about 5,500 K and blue shade 7,000–10,000 K. Your brain adapts automatically: a sheet of paper looks white under any of them. The camera must do it in software, by estimating the light and dividing it out.

**RAW versus JPEG.** A RAW file stores the sensor mosaic with all its precision (12–14 bits per sample), so white balance, exposure and colour can be changed freely afterwards. A JPEG has all those decisions **baked in** at 8 bits per channel and is compressed with a method that throws away detail the eye barely notices. It is far smaller but much less flexible.`,
      keyPoints: [
        'Photosites measure brightness only; a **colour filter array** adds colour.',
        'The **Bayer** pattern is RGGB: two greens per red and blue.',
        '**Demosaicing** fills in the missing colours from neighbours.',
        '**White balance** removes the colour cast of the light source (Kelvin).',
      ],
      quiz: [
        { q: 'Why does the Bayer pattern have twice as many green filters?', options: ['Green filters are cheaper', 'Our eyes are most sensitive to green, which carries most detail', 'Plants are green', 'To save battery'], answer: 1, explain: 'Green dominates perceived brightness and detail.' },
        { q: 'A photo taken under a household bulb looks orange. What fixes it?', options: ['Higher ISO', 'Setting white balance to ~3000 K', 'A faster shutter', 'Demosaicing again'], answer: 1, explain: 'Matching the white balance to the warm light source neutralises the cast.' },
        { q: 'What does a RAW file contain that a JPEG does not?', options: ['GPS', 'The unprocessed sensor mosaic with full precision', 'Sound', 'Only black and white'], answer: 1, explain: 'RAW keeps the original sensor data, so processing choices can be redone later.' },
      ],
    },
    {
      id: 'focal-length',
      tag: 'ZOOM',
      title: 'Focal Length, Zoom and Sensor Size',
      summary: 'Wide angle versus telephoto, angle of view, and why a phone’s 7 mm lens acts like a 26 mm one.',
      minutes: 7,
      sceneTitle: 'Field of view from above, and through the camera',
      sceneHint: 'Slide the focal length and watch the cone narrow',
      scene: lazy(() => import('./scenes/FocalLength')),
      steps: [
        { title: 'Wide angle: 24 mm', body: 'A **short focal length** sees a wide **angle of view** (74° across on a full-frame sensor). The cup, the flowers, the trees and the street all fit in.' },
        { title: 'Normal: 50 mm', body: 'Around **50 mm** the view feels natural, similar to how much we attend to with our eyes. The angle is about 40°.' },
        { title: 'Telephoto: 105 mm', body: 'Doubling the focal length **halves the angle of view** (about 19°) and magnifies everything 2×. The flowers fill the frame.' },
        { title: '200 mm: compression and blur', body: 'At **200 mm** only a 10° slice is seen. The background looks **closer and bigger** relative to the subject, and depth of field becomes very shallow even at f/4.' },
        { title: 'Sensor size and crop factor', body: 'A smaller sensor sees a smaller part of the image the lens forms, so it **crops** it. On APS-C (crop ×1.5) a 50 mm lens frames like 75 mm. A phone sensor is so small that its 6.9 mm lens frames like ~26 mm.' },
        { title: 'Putting it together', body: 'Focal length sets **how much** of the world you capture. Distance sets **perspective**. Aperture and focal length together set the **blur**. Try changing all three.' },
      ],
      deepDive: `**Angle of view** depends on just two things: the focal length f and the sensor width. Horizontally it is 2·atan(sensor width / 2f). For a 36 mm-wide full-frame sensor: 24 mm → 74°, 50 mm → 40°, 100 mm → 20°, 200 mm → 10°.

**Zoom lenses** change their focal length by moving groups of glass elements, so one lens can cover, say, 24–105 mm. Phones usually have several fixed lenses (ultra-wide, main, telephoto) and switch between them, cropping digitally in between.

**Perspective compression** is a famous effect that people often credit to telephoto lenses. In fact it comes from **standing far away**. Telephoto lenses just let you stand far away and still fill the frame. Faces photographed from 3 m with an 85 mm lens look flattering and natural. From 30 cm with a wide lens, noses look enlarged because the nose is much closer than the ears.

The **crop factor** compares sensor sizes. Multiply a lens's focal length by the crop factor to get the **equivalent** focal length: the full-frame lens that gives the same framing. A phone's main camera at 6.9 mm × ~3.8 ≈ 26 mm equivalent. Because phone lenses are so short, they also have a huge depth of field. That is why "portrait mode" blur on phones is simulated in software using depth estimation.`,
      keyPoints: [
        'Longer focal length = **narrower angle of view** = more magnification.',
        'Angle of view = 2·atan(sensor width / 2f).',
        '**Crop factor** × focal length = full-frame **equivalent** framing.',
        '**Perspective** comes from camera distance, not the lens itself.',
      ],
      quiz: [
        { q: 'You switch from a 35 mm to a 70 mm lens without moving. What happens?', options: ['The angle of view doubles', 'The angle of view roughly halves; things look 2× bigger', 'Nothing changes', 'The image gets brighter'], answer: 1, explain: 'Doubling the focal length halves the angle of view and doubles the magnification.' },
        { q: 'A 50 mm lens on an APS-C camera (crop 1.5) frames like…', options: ['33 mm', '50 mm', '75 mm', '100 mm'], answer: 2, explain: '50 × 1.5 = 75 mm equivalent.' },
        { q: 'Where does “perspective compression” really come from?', options: ['Telephoto glass', 'Standing farther from the subject', 'High ISO', 'Small apertures'], answer: 1, explain: 'Perspective depends on distance; a telephoto just lets you fill the frame from far away.' },
      ],
    },
    {
      id: 'exposure-lab',
      tag: 'LAB',
      title: 'The Exposure Triangle: Free Camera Lab',
      summary: 'Aperture, shutter and ISO together. Complete six photo missions with every control unlocked.',
      minutes: 12,
      sceneTitle: 'Full manual camera',
      sceneHint: 'Aim for 0 EV on the meter, and watch the histogram',
      scene: lazy(() => import('./scenes/Lab')),
      steps: [
        { title: 'Mission 1: get a correct exposure', body: 'It is dusk and the photo is nearly **black**: the meter shows many stops under. Open the **aperture**, slow the **shutter** or raise **ISO** until the meter sits near **0 EV** and the histogram spreads across.' },
        { title: 'Mission 2: freeze the cyclist', body: 'The cyclist is a blur at 1/30 s. Choose a shutter of **1/500 s or faster**, then rebalance with aperture or ISO so the exposure stays near 0 EV.' },
        { title: 'Mission 3: a dreamy portrait', body: 'Make the flowers sharp and the background **melt**: widest aperture (**f/1.4–f/2**), focus at 2 m, 85 mm or longer. Then fix the exposure with the **shutter**.' },
        { title: 'Mission 4: night street on a tripod', body: 'It is night. Turn on the **tripod**, keep **ISO low** for a clean image and use a **long shutter** (1/4 s or more). The lights glow and the passing cyclist turns into a trail.' },
        { title: 'Mission 5: everything sharp', body: 'Bright sun, 24 mm. Get the cup at 0.9 m **and** the city sharp: stop down to **f/11–f/16** and focus around 2–3 m (the hyperfocal trick). Watch the green sharp zone in the strip.' },
        { title: 'Mission 6: the noise trade-off', body: 'ISO 6400 at night is correctly exposed but **grainy**. Can you get a cleaner shot? On the tripod, lower ISO and lengthen the shutter. If people are moving, you must accept some noise or some blur.' },
      ],
      deepDive: `Every exposure is a balance of three settings, each measured in **stops**:

**Aperture** (f-number): more light, but less depth of field.
**Shutter speed**: more light, but more motion blur and camera shake.
**ISO**: more brightness, but more visible noise.

The camera's **exposure value** combines them: **EV = log₂(N²/t) − log₂(ISO/100)**. A scene also has a brightness in EV: bright sun is about 15, overcast about 12, dusk around 8, a night street around 5. When the two match, the exposure is correct. The simulator's meter shows exactly that difference.

The **sunny 16 rule** is a famous shortcut that falls out of this formula: in bright sun, at f/16, set the shutter to 1/ISO. So at ISO 100, use 1/100 s.

The **histogram** shows how many pixels have each brightness, from black on the left to white on the right. A pile-up against the right wall means **clipped highlights**: detail lost to pure white, which can never be recovered. A pile-up on the left means **crushed shadows**. A common technique is to "expose to the right": as bright as possible without clipping, because brighter exposures collect more photons and therefore have less noise.

Every mission here is a real photographer's decision. There is rarely one right answer, only trade-offs chosen for the picture you want.`,
      keyPoints: [
        'Exposure = **aperture + shutter + ISO**, each counted in **stops**.',
        'Trade them: +1 stop of aperture = −1 stop of shutter for the same brightness.',
        'Use the **meter** (0 EV) and the **histogram** (avoid clipping).',
        'Choose each setting for its **side effect**: depth of field, motion or noise.',
      ],
      quiz: [
        { q: 'Correct exposure at f/8, 1/125 s, ISO 400. You change to f/5.6 (one stop more light). To keep the same exposure you can…', options: ['Use 1/250 s', 'Use 1/60 s', 'Use ISO 800', 'Change nothing'], answer: 0, explain: 'One stop more from the aperture is cancelled by one stop less from the shutter (1/250 s).' },
        { q: 'The histogram is piled against the right edge. What does that mean?', options: ['Shadows are crushed', 'Highlights are clipped to pure white', 'The photo is perfect', 'The ISO is too low'], answer: 1, explain: 'The right edge is pure white; a pile-up there means lost highlight detail.' },
        { q: 'Using the sunny 16 rule at ISO 200, what shutter speed suits f/16 in bright sun?', options: ['1/16 s', '1/200 s', '1/2000 s', '1 s'], answer: 1, explain: 'Sunny 16: at f/16, shutter ≈ 1/ISO, so 1/200 s.' },
      ],
    },
  ],
}
