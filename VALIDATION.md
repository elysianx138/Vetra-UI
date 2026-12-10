# 0.2.0-alpha.0 validation

Validated locally against the production playground and a separate consumer installing the actual tarball.

## Passed

- `pnpm build`: Vue/TypeScript checks, ESM, lazy controls renderer, CSS and generated declarations.
- `pnpm test`: SSR for all exported components; independent model values; source integrity checks for unchanged engines, controls GLSL/helpers, the original slide/popup controllers and controls step/draw methods; no React imports.
- `pnpm build:playground`: type-checked production showcase and integration fixture.
- `pnpm test:browser`: original component interactions plus new primitives, fractional slider steps with nonzero min, switch/checkbox input, Select keyboard/typeahead/disabled options/focus restoration, native FormData/reset, Slide spring return/success/auto-reset/error retry, unmount during pending actions, mobile touch selection and no-WebGL/reduced-motion fallbacks.
- `pnpm test:package`: real tgz installed into an independent temporary Vue project; consumer type checks, production build, distributed CSS resolution and no React in the installed dependency graph.
- Button's material/tint/size/icon/pull variants render at a 390px viewport without horizontal overflow. Variant components mount only when expanded.

## Phone profile observation

`pnpm perf:phone` was run against the production build in headless Chrome with a 390 × 844 viewport, touch emulation and CPU throttled 6×. This uses a software GPU and is not a real-phone FPS guarantee.

The sampled Select opening recorded 146 GPU draw calls and 5 texture uploads in its initial observation window. Callback gaps included 24 over 34ms, with a maximum recorded gap of about 243ms. The animation continued settling after the initial 3.2 seconds; a later 700ms window recorded **0 draws and 0 uploads**.

This confirms eventual rendering sleep in this scene. It also shows substantial frame delays under this profile. A hardware baseline, direct upstream comparison, drawDom call counts and broader per-component phone profiles remain to be measured before making low-end performance claims. No original shader or spring values were changed to make the profile pass.

Detailed screenshots and JSON reports are generated locally into ignored `artifacts/`. The GitHub Actions workflow runs build, SSR/integrity and browser checks; earlier hosted runs were blocked by the account's billing/spending restriction before any build step started.
