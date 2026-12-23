# crespi

An interactive 3D web experience of the UNESCO-listed workers' village of
**Crespi d'Adda**. The site renders real-time 3D models of the village's
monuments (factory, cemetery, houses, church, doctor's house) that can be
explored, focused, and opened into dedicated pages with 360° photography and
historical text.

## Stack

- **React 18** + **Vite 6** — single-page application and bundler
- **Three.js** — WebGL rendering for the village scene and 360° panoramas
- **ESLint 9** — linting
- **Bun** (local dev) / **npm** (CI) — package manager and runtime

## Architecture

### 3D village scene (`src/components/Scene.jsx`)

- A single `THREE.WebGLRenderer` with `OrbitControls` renders the village.
- Models are loaded as **GLB** via `GLTFLoader` + `MeshoptDecoder`
  (`src/three/loadModels.js`), positioned on an orbit around the origin by
  `src/configuration/config.js`.
- Model picking uses a `Raycaster` on pointer-up (with a tap-distance threshold
  to distinguish taps from drags).
- Focusing a monument animates the camera along a spherical orbit
  (`buildOrbitTransition`, cubic ease-in-out); exiting orbits back to the home
  overview.
- State is driven by a reducer (`src/context/AppContext.jsx`) that also keeps
  the **URL hash** as the source of truth for routing (`#/monument`,
  `#/monument/info`, `#/info`).

### 360° photo spheres (`src/components/PhotoSphere.jsx`)

- Inverted `SphereGeometry` (radius 20) textured with equirectangular JPGs,
  lazy-initialised via `IntersectionObserver`.
- Images are resolved through Vite's `import.meta.glob`, so they are hashed and
  bundled.

### Asset pipeline (`scripts/compress-models.mjs`)

Source `.gltf` assets (expected under `src/assets/3d/`, not tracked in the repo)
are optimised into `.glb` under `public/models/` using `@gltf-transform`:

- `dedup`, `weld`, `flatten`, `join`, `prune`
- `textureCompress` → WebP, resized to 1024px
- `meshopt` compression (medium level)

### Static SEO (`scripts/generate-seo-pages.mjs`, `scripts/seo-data.mjs`)

The SPA renders all content client-side, so a non-JS crawler sees an empty page.
After `vite build`, the script writes crawlable HTML into `dist/` for each
monument (`/monumenti/<slug>/`) plus a `sitemap.xml`:

- Full descriptive text, hero image, breadcrumbs and internal links
- JSON-LD structured data (`TouristAttraction`, `BreadcrumbList`, `WebSite`,
  `Organization`)
- `canonical`, `hreflang` alternates, Open Graph and Twitter cards

Metadata is the single source of truth in `scripts/seo-data.mjs`. An English
mirror (`/en/`) is defined but currently disabled — re-enable it by restoring
`['ita', 'eng']` in `generate-seo-pages.mjs`.

## Commands

```bash
bun install
bun run dev          # start the Vite dev server
bun run build        # vite build + generate static SEO pages into dist/
bun run generate:seo # regenerate static pages and sitemap into dist/
bun run preview      # preview the production build
bun run lint         # ESLint on src/
bun run compress:models # rebuild optimised .glb models from source .gltf
```

## Deployment

Published to **GitHub Pages** at <https://visionn.github.io/crespi/> via
`.github/workflows/deploy.yml`. The CI runner has no Bun, so it uses **Node 20 +
npm** (`npm ci` → `npm run build`) and publishes `dist/` to the `gh-pages`
branch.

`vite.config.js` sets `base: '/crespi/'` so assets resolve under the project
subpath, and splits `three` into its own chunk via `manualChunks`.

## Project structure

```
src/
  components/   React components (Scene, PhotoSphere, MonumentPage, ...)
  configuration/config.js   Monument order, positions, localized copy
  context/AppContext.jsx    State reducer + hash router
  three/        GLTF loading and disposal utilities
  assets/       Images, markdown text, README.gif
scripts/
  generate-seo-pages.mjs   Post-build static HTML + sitemap generator
  seo-data.mjs             Central SEO metadata
  compress-models.mjs      glTF → GLB optimisation pipeline
public/models/  Optimised .glb models served at build time
```
