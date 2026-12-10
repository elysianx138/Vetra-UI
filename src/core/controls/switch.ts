// Original Liquid Glass switch drawing, springs and pointer handling (MIT).
import { drawTrack, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from './glass/physics'
const TRACK = { w: 137, h: 60 }
const KNOB = { w: 81, h: 51 }
const PAD = (TRACK.h - KNOB.h) / 2
const MARGIN = { x: 60, top: 50, bottom: 130 }
const heights = { sm: 22, md: 28, lg: 36 }
/** A flick: let go while the knob still moves at least `speed` px per ms (over the last `window` ms), and it goes the way it was flicked. */
const FLICK = { speed: 0.11, window: 80 }


import type { GlassViewSpec } from './glass/runtime'
type ControlPointer=PointerEvent & {currentTarget:HTMLButtonElement}
export type SwitchOptions={on:boolean;setOn:(value:boolean)=>void;size:'sm'|'md'|'lg';color?:string;disabled:boolean;lensScale:number;refraction:number;knobBounce:number}
export const createSwitchState=(on:boolean)=>({sim:{current:{pos:{x:on?1:0,v:0} as Spring,press:{x:0,v:0} as Spring,pressed:false,dragPos:null as number|null}},drag:{current:null as {id:number;startX:number;startPos:number;moved:boolean;trail:{x:number;t:number}[]} |null},pointerToggled:{current:false}})
export function switchBehavior({on,setOn,size,color,disabled,lensScale,refraction,knobBounce}:SwitchOptions,state:ReturnType<typeof createSwitchState>){
  const unit = heights[size] / TRACK.h
  const w = TRACK.w * unit
  const h = TRACK.h * unit
  const travel = TRACK.w - KNOB.w - PAD * 2

  const {sim,drag,pointerToggled}=state
  const spec: GlassViewSpec = {
    width: (TRACK.w + MARGIN.x * 2) * unit,
    height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current
      const target = s.dragPos ?? (on ? 1 : 0)
      if (reduced) {
        s.pos = { x: target, v: 0 }
        s.press = { x: s.pressed ? 1 : 0, v: 0 }
        return false
      }
      // The knob swells into the clear lens while it crosses the track, then settles.
      const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08
      const a = s.dragPos !== null ? stepSpring(s.pos, target, 40, 1, dt) : stepSpring(s.pos, target, 15, 1 - knobBounce, dt)
      const b = stepSpring(s.press, s.pressed || travelling ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
      return a || b
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: (MARGIN.top + TRACK.h / 2) * unit,
        length: w,
        height: h,
        fillEnd: (MARGIN.x + TRACK.w) * unit,
        track: tokens.track,
        accent: color ?? tokens.accent,
        fillOpacity: saturate(s.pos.x),
      })
      const k = (KNOB.h * lensScale) / 120
      const o = { ...scaleOptics(sliderOptics, k), refraction, cornerRadius: 999 }
      const lens = pressedLens(s.press.x, KNOB, { w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 1, o)
      return {
        ...lens,
        x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
        y: MARGIN.top + TRACK.h / 2,
        stretchX: 1,
        stretchY: 1,
        shiftX: 0,
        // The resting knob stays a white pill in both themes.
        frostCenter: '#ffffff',
        frostEdge: '#e9ebef',
      }
    },
  }

  const localX = (e: ControlPointer) => e.clientX - e.currentTarget.getBoundingClientRect().left
  const onPointerDown = (e: ControlPointer) => {
    if (disabled || e.button !== 0 || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    sim.current.pressed = true
    drag.current = { id: e.pointerId, startX: localX(e), startPos: on ? 1 : 0, moved: false, trail: [{ x: localX(e), t: e.timeStamp }] }
  }
  const onPointerMove = (e: ControlPointer) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    d.trail.push({ x: localX(e), t: e.timeStamp })
    while (d.trail.length > 2 && e.timeStamp - d.trail[0].t > FLICK.window) d.trail.shift()
    const dx = localX(e) - d.startX
    if (!d.moved && Math.abs(dx) < 3) return
    d.moved = true
    sim.current.dragPos = saturate(d.startPos + dx / (travel * unit))
  }
  const onPointerUp = (e: ControlPointer) => {
    const d = drag.current
    if (d && e.pointerId !== d.id) return
    drag.current = null
    const s = sim.current
    s.pressed = false
    if (!d) return
    // Taken by the browser (a scroll, a system gesture): nothing is toggled.
    if (e.type === 'pointercancel') {
      s.dragPos = null
      return
    }
    const first = d.trail[0]
    const span = e.timeStamp - first.t
    const speed = span > 0 && span <= FLICK.window * 2 ? (localX(e) - first.x) / span : 0
    const next = !d.moved ? !on : Math.abs(speed) >= FLICK.speed ? speed > 0 : (s.dragPos ?? 0) > 0.5
    s.dragPos = null
    pointerToggled.current = true
    setOn(next)
  }


 return {spec,w,h,unit,onPointerDown,onPointerMove,onPointerUp}
}
