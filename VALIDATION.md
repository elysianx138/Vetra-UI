# Validation

## Unreleased — upstream demo correction

The previous custom showcase was not a visual parity check. The current gallery follows the upstream demo source layouts/data/icons and separates morph, stretch and grow examples. Added browser coverage for whole-group popup ownership, a single shared canvas, group-centered positioning, keyboard opening, disabled-trigger behavior and focus restoration. Local library/showcase builds, source/SSR checks, browser regressions and the repository-subpath site check passed. A real tarball consumer also passed types, bundle and SSR checks. Restored source menu dimensions and the neutral grid background after comparison with the upstream local docs page.

This is not a complete pixel or frame-by-frame parity certification. Existing source integrity tests protect inherited renderer/motion code; they do not establish end-to-end visual parity.

## 0.3.0-alpha.0

- Button Group reveal/text-swap, roving focus and reachable disabled actions passed.
- Dropdown stretch/morph, centered Popover placement, Menu grow, checkbox/radio models, nested keyboard navigation and hierarchy close passed.
- Search droplets, ranking/accent folding, completion, Chinese IME, stale-request abort, error recovery and pending unmount passed.
- No-WebGL2/no-Popover-API/reduced-motion fallbacks and 390px mobile interactions passed.
- Real tarball consumer checks passed with Vue 3.5.0 and 3.5.26: type checks, production bundle and SSR, including no remote search work on the server.
- Chromium 158 and Playwright WebKit 26.0 basic overlay/search interaction and glass drawing passed. This is not physical iOS Safari certification; see COMPATIBILITY.md.
- Existing upstream shaders/controllers remain protected; original Search timing, optics, rank, fold and height driver are now checked too.
- The public-site build/workflow is prepared for manual deployment. No public deployment, repository visibility change or social posting was performed.

## 0.2.0-alpha.0 validation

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

## Documentation site first batch — 2026-12-10

Local checks passed: `pnpm build`, `pnpm test`, `pnpm build:playground`, `pnpm test:browser`, `pnpm test:package` (Vue 3.5.26), `pnpm build:site`, and `pnpm test:site` against the static public output at `http://127.0.0.1:5186/Vetra-UI/`.

The site check now covers catalog filtering, Button and Dropdown documentation deep links and reload, demo selection, code-copy content and feedback (clipboard API stubbed for deterministic browser verification), mobile directory navigation, unknown routes, legacy demo anchors, asset failures and page errors. Desktop home/documentation and 390px guide screenshots were visually inspected. Browser interaction checks retain original renderer, motion, cleanup and fallback coverage. Tests now scroll the first demo into view after the new hero, and target the showcase when checking Sweep state.

This is local validation, not a deployment or a real-device certification. Only Button / Dropdown have standalone component documentation in this batch. Other components retain existing demos; full English documentation, homepage lazy mounting, all API pages and real App WebView checks remain pending. Hash routes share the entry HTML metadata.

### Liquid Glass site layout follow-up

The landing now uses a single Slide to Confirm and the original Sweep function to enter the component catalog. Live demos moved from the landing to the catalog; legacy anchors still resolve there. The documentation shell follows the reference site with frame rails, centered navigation, a full component sidebar, right-hand section links and Preview / Code panels. Default Button preview now matches its minimal code example.

Revalidated: library build, SSR/integrity, playground build, all three browser interaction suites, public site build and static-site browser checks at `/Vetra-UI/`. Site checks include the landing slider keyboard confirmation (`End`), navigation through Sweep and Preview / Code switching. Desktop and 390px screenshots inspected. No pixel-parity claim, full English site or public deployment.

## Catalog disclosures and Chinese action label

Removed the showcase universal box-sizing reset that overrode the Action Button label content-box. Browser measurement now reports a 92px outer label for 60px Chinese text plus padding, with no clipping. Added a content-fit regression assertion to tests/browser.mjs. Unified legacy variant disclosures with controls disclosures, and moved replay / slide simulation controls inside their respective disclosures.

Library build, SSR/integrity, playground and public-site builds passed. Main and second-wave browser suites passed, and a targeted 390px check covered expanded card variants, slide reset / simulated failure controls and Action Button success text without horizontal overflow. The combined browser run timed out once on mobile submenu Favourites; a standalone third-wave rerun passed all checks. Desktop and mobile screenshots inspected. Changes are local; deployment remains blocked on the disconnected Cloudflare Git integration.

## Component documentation expansion

Added 13 component detail pages linking to existing interactive examples. All 13 generated Vue examples were type-checked against local source; a 390px browser run visited and reloaded each new route, checked examples, overflow and page errors. This does not cover all API combinations or validate an independently installed package for each example.
