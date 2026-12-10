# Vetra UI

This is an independent native Vue 3 adaptation of Liquid Glass. Read HANDOFF.md, README.md, MIGRATION.md and UPSTREAM.json before changes. ROADMAP.md records the next GitHub and demo-site phase; its planned items are not shipped features.

- Use pnpm. Build with `pnpm build`, run `pnpm test` and `pnpm build:playground`. Run browser checks after interaction/rendering changes.
- Preserve original rendering, optics, spring constants and motion choreography. Do not replace pending components with generic CSS glass.
- `src/core` has no framework dependency; `src/components` owns native Vue state, models, events and lifecycles. Never add React, React DOM or a React bridge.
- Keep MIT and embedded third-party notices. No claim that inherited engines or motion code were authored by Vetra UI.
- Update MIGRATION.md truthfully. Ported render bodies do not imply all APIs, demos or accessibility cases have parity.
- Ensure setup is SSR-safe. Dispose observers, listeners, timers and renderer views on unmount. Use the original engine frame for motion affecting glass hosts.
- Background snapshot limitations and shared-context behavior follow upstream. Do not casually rewrite source protected by UPSTREAM.json; investigate differences instead of updating hashes to silence tests.
- Do not commit node_modules, generated dist, credentials, local artifacts or tarballs.
