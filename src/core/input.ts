// GlassInput — a text field of liquid glass whose clear button is a droplet of it.
//
//   empty     [ Email                      ]        one body
//   typed     [ hollis@exam|        ]  ( × )        the clear button pinches off the field's end
//   cleared   [ Email                      ]        it melts back in as the text goes
//
//   <GlassInput placeholder="Email" type="email" clearLabel="Clear email" />
//   <GlassInput start="https://" defaultValue="example.com" aria-label="Website" />
//
// Wrap it in UI SDK's Field for a visible label, a description and errors (`<Field><FieldLabel>
// Email</FieldLabel><GlassInput /></Field>`); the field names it and marks it invalid. `start` and
// `end` sit inside the glass beside the text (an icon, `https://`, `.com`): pressing them focuses
// the field. Every native input prop goes to the input itself (type, name, autoComplete, required,
// pattern…), and so do UI SDK's `value`, `defaultValue`, `onValueChange` and `controller`.
//
// UI SDK's Input owns the behaviour (the native field, the form, the Field it is in, the reasons
// a value changes); the kit's engine draws the glass, Search's field glass, frosted, so a field
// and a search field side by side are one material. The field is a surface, the droplet
// included: a press lights it where it lands, and placing the caret melts nothing. The droplet
// melts in only when the text is gone. Needs @ui-sdk/core and @ui-sdk/react. Without WebGL2 it is
// a plain frosted field with a clear button at its end. COPY VERBATIM. MIT.
//
// A value that fails its check shakes the field from side to side (`shake`; inside a Field, the
// whole Field: its label and its message with it): when a form is
// submitted with it (the input's `invalid` event) and when your code marks it invalid (a Field's
// `invalid`). GlassInputError, below it in the Field, is the message: a pill that rises in under
// the field, goes up and out of a blur two seconds later (`hideAfter`), and comes in anew on every
// failed submit. Both are Lué Studio's contact form (lue.studio/contact), taken from its code and
// checked frame by frame against a recording of it: the shake is motion's
// `animate(card, { x: [0, -2, 2, -2, 2, 0] }, { duration: 0.2, ease: 'easeIn' })` (easeIn on each
// of the five steps), and the pill's motion is its `initial`, `animate`, `exit` and spring, written
// here as Web Animations (INPUT_SHAKE, INPUT_ERROR).
//
//   <Field name="email">
//     <FieldLabel>Email</FieldLabel>
//     <GlassInput type="email" required />
//     <GlassInputError match="valueMissing">Enter your email.</GlassInputError>
//     <GlassInputError match="typeMismatch">That is not an email address.</GlassInputError>
//   </Field>

// Adapted from Liquid Glass (MIT), including attributed Lué Studio motion.
export const INPUT_SHAKE = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: 'cubic-bezier(.42,0,1,1)' }

/**
 * GlassInputError's pill. It comes in from `from` on a spring (motion's `bounce` and
 * `visualDuration`), stays `hideAfter` ms, and goes to `leave` in `leave.ms` on `leave.ease`
 * (motion's easeOut). Lué Studio's numbers: do not tune them casually.
 */
export const INPUT_ERROR = {
  from: { y: 20, scale: 0.9, blur: 4 },
  spring: { bounce: 0.2, visualDuration: 0.2 },
  hideAfter: 2000,
  leave: { y: -20, scale: 1.4, blur: 12, ms: 300, ease: 'cubic-bezier(0,0,.58,1)' },
}

/**
 * motion's spring for `bounce` and `visualDuration`, as Web Animations take it: a `linear()` curve
 * and the time it takes to settle. Stiffness (2π / (1.2 × visualDuration))², damping
 * 2 × (1 − bounce) × √stiffness, mass 1: motion's own conversion. It overshoots (scale past 1, the
 * pill a little above its place), as motion's does.
 */
export function springCurve({ bounce, visualDuration }: { bounce: number; visualDuration: number }) {
  const omega = (2 * Math.PI) / (visualDuration * 1.2)
  const zeta = Math.min(1, Math.max(0.05, 1 - bounce))
  const damped = omega * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  const left = (t: number) => Math.exp(-zeta * omega * t) * (Math.cos(damped * t) + ((zeta * omega) / damped) * Math.sin(damped * t))
  // Settled once what is left of the way is under a thousandth, for good.
  const seconds = Math.log(1000 * Math.hypot(1, (zeta * omega) / damped)) / (zeta * omega)
  const steps = 48
  const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : 1 - left((seconds * i) / steps)).toFixed(4))
  return { ms: Math.round(seconds * 1000), easing: `linear(${points.join(', ')})` }
}

export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Starts an animation on the frame it was asked for, as motion does (its time counts from that
 * frame's start), not on the next one, where Web Animations would begin it: a frame sooner.
 */
export function now(animation: Animation) {
  const time = document.timeline.currentTime
  if (time !== null) animation.startTime = time
  return animation
}
