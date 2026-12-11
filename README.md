# Fusion Fit Gym — concept site

A single-page, no-build static site for Fusion Fit Gym, Aishbagh, Lucknow.
The centrepiece is an interactive 3D concept of the training floor, generated
procedurally in Three.js, with an isometric plan view as the fallback and as a
second way to read the layout.

Live concept preview: see the link delivered with the project report.

## What is real, what is not

Real, confirmed facts (the only ones on the page):

- Name: Fusion Fit Gym
- Area: Aishbagh, Lucknow
- Phone: 98396 64779
- Google rating: 4.9 from 311 reviews
- Street address and hours: as listed publicly (hours carry a "confirm with the gym" note)

Everything else is labelled:

- The 3D explorer and the plan are a **concept layout**, generated geometry, not a
  photograph or a scan of the gym. Labelled on the stage, in each hotspot panel,
  in the FAQ and in the footer.
- Membership plans are placeholders marked **DEMO**, priced "Price on enquiry".
- Trainer slots are empty and reserved: no invented names, certificates or faces.
- No testimonials or review quotes are shown anywhere.

## Files

| File | Role |
| --- | --- |
| `index.html` | Page markup, copy, SEO meta, JSON-LD (HealthClub + FAQPage) |
| `styles.css` | All styling: tokens, layout, components, responsive rules |
| `data.js` | Single source of truth for gym facts, zone copy, equipment placement, hotspots, plan footprints |
| `scene3d.js` | Three.js scene: procedural hall, equipment builders, lighting, camera, controls, quality tiers |
| `explorer.js` | Explorer UI: zone chips, hotspots, info panel, isometric plan view |
| `app.js` | Page behaviour: header, nav, reveals, hero parallax, enquiry form to WhatsApp |
| `three.module.js` | Three.js r169 (MIT), vendored minified build |

No build step, no framework, no CDN at runtime. All modules are ES modules
loaded directly by the browser; `scene3d.js` is imported lazily when the
explorer approaches the viewport, so first paint never waits for WebGL.

## Running locally

Any static server works:

    python3 -m http.server 8099

Then open http://localhost:8099/.

## The 3D explorer

- One WebGL context, created only when the stage is near the viewport.
- Hall is 22 m x 14 m x 4.15 m. Walls, partitions, ceiling light strips, glazing
  and every machine are built from boxes/cylinders at runtime; there are no
  imported models or textures except canvas-generated ones (floor grain,
  environment map, sign text, contact shadows).
- Overview is a dollhouse cutaway (ceiling and south wall hidden) so the whole
  floor reads at once; zone views fly the camera inside.
- Interaction: drag to orbit, pinch or +/- to zoom, chips to change zone, tap a
  marker for a detail panel, `Plan` for the isometric drawing.
- Quality tiers from `navigator.hardwareConcurrency`, `deviceMemory`, Save-Data
  and viewport width choose pixel ratio and antialiasing; a one-shot frame-time
  check drops the pixel ratio to 1 if the first 90 frames average over 30 ms.
- No shadows maps, no post-processing: contact shadows are canvas gradients and
  glow is additive planes, which is what keeps it cheap on a mid-range phone.

## Deliberate limitations

- Procedural geometry can look sharp and expensive, but it cannot look
  photoreal. A real photographic 3D walkthrough needs a scan (LiDAR or
  photogrammetry) of the actual room, which needs the owner's space and time.
- The layout is a proposal. Real zone sizes, equipment models and floor count
  have to come from the owner.
