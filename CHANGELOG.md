# Changelog

## Unreleased — restore upstream demonstrations

Restore the upstream Button Group, Dropdown, Popover, Menu and Search demo scenes and variants instead of presenting custom repeated layouts as migration evidence. Add automatic nested-group spacing and whole-group popup anchoring through the control slot / popup-trigger item. Keep the original morph controller unchanged. Restore return-label spelling for custom morph triggers, faded menu separators and Search closing-row icon slots. Restore the upstream 176px menu minimum used by the reference scenes and the 224px View variant.

Document the project handoff, verified release/CI state, remaining migration and performance work, and the next GitHub/demo-site phase in HANDOFF.md and ROADMAP.md.

## 0.3.0-alpha.0

Migrate Button Group, Dropdown Menu, Popover, Menu and Search. Reuse original shared glass and popup controllers, port Reveal/text swaps and the original search ranking/optics/height driver. Add native Vue keyboard and nested-menu models, abortable search, IME and async action validation. Verify Vue 3.5.0/3.5.26 tarball consumers and Chromium/WebKit interactions. Prepare English README, compatibility/launch guides and an undispatched public-site workflow.

## 0.2.0-alpha.0

Migrate Slide to Confirm, Slider, Switch, Checkbox and Select to native Vue. Preserve original slide/popup controllers and controls shaders/physics. Add v-model, native form/reset integration, keyboard behavior and lazy-rendered component variants. Add integration, SSR and upstream integrity checks.

## 0.1.0-alpha.0 — showcase fix

Remove inline usage snippets from the showcase so it focuses on interactive effects. Usage examples remain in README.md and AI.md.

## 0.1.0-alpha.0

Initial native Vue migration of the original Liquid Glass layer, lens and flowing badge logic, with Button, Action Button, Tabs, Card, Badge and the original Sweep function. Includes standalone ESM/types/CSS distribution, Chinese playground, upstream integrity checks and SSR/browser validation. See MIGRATION.md for remaining components and known differences.
