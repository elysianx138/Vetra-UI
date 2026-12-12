# Third-party notices

Vetra UI is a native Vue adaptation based on Liquid Glass, not an official Vue distribution by the upstream author.

## Liquid Glass

- Source: https://github.com/bilalgursen/liquid-glass
- Copyright (c) 2026 Bilal Abdullah Gürşen
- License: MIT, reproduced in LICENSE.
- The renderer, DOM snapshot, gather, sweep and wave sources are retained verbatim. Layer, lens, badge and slide effect bodies are adapted into framework-independent mount functions and Vue lifecycles. Component layout, material constants and choreography are derived from the original components.
- The controls renderer, GLSL, optics and draw helpers are retained verbatim; Switch / Slider / Checkbox reuse the original step and draw methods. The complete popup createMorph controller is preserved. Native Vue integration owns state, forms, keyboard and lifecycle.
- Button Group / Reveal layout and timings are derived from the original. Dropdown / Popover / Menu reuse the unchanged popup controller in its stretch / morph / grow modes. Search retains original optics, timing, ranking and height-driver logic with Vue-native state and request management.
- UPSTREAM.json records the local reference commit and normalized SHA-256 checksums.

## Embedded effect attributions

The original source files retain their detailed attribution and license notices, including glimm page effects by Noman Ijaz (MIT), Distortion Waves by Jakub Antalik (MIT), and Glisse-derived optical references. See src/core/glass-gather.ts, glass-sweep.ts, glass-wave-model.ts and glass-wave-renderer.ts for the original notices. These notices must be preserved when redistributing the code.

## Hugeicons Free (playground only)

The reference demos use @hugeicons/core-free-icons 4.4.0 (MIT), the same icon paths used in the upstream examples. This is a development dependency; the component package does not import it. Source: https://www.npmjs.com/package/@hugeicons/core-free-icons.

## Documentation site reference

The documentation layout and organisation follow the Liquid Glass site: a slide-led landing page, component gallery, restrained frame rails, and documentation navigation with preview/code panels. These are implemented in native Vue for Vetra UI; upstream branding, sponsorship claims and React installation instructions are not presented as Vetra features.

## Vetra UI additions

The music application template in playground/music combines existing Vetra UI components with a separate pointer-driven height-field water effect. Its source is distributed under the repository MIT license. It does not replace or claim authorship of inherited Liquid Glass rendering or motion. The garden.webp wallpaper was AI-generated for this template. The four MP3 demo tracks are generated from sine harmonics by scripts/generate-music-demo.py without external recording samples. Kiln & Moss, Garden Hours and track titles are demo names. The supplied visual reference was observed for layout and movement, without copying its assets or code.

Vue lifecycle adapters, Vue component integration, packaging, playground and validation are distributed under the MIT terms in LICENSE. Original authorship of inherited shader and motion code is not claimed by Vetra UI.

## Remaining component adapters

Input/error motion is derived from the upstream Lué Studio contact-form reference (https://lue.studio/contact); Accordion tiles retain the upstream Skiper UI motion reference (https://skiper-ui.com/v1/skiper103). Date Reel physics/drawing and Toast optical/arrival constants are adapted from Liquid Glass. These are inherited implementations and references, not Vetra-authored motion designs. Vue behavior and native DOM integration are maintained here.
