// Original Liquid Glass slider optics, physics and pointer handling (MIT).
import { drawTrack, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, sliderOptics, stepSpring, saturate, type Spring } from './glass/physics'
const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
/** The smallest `lensScale`: a held lens as tall as the thumb at rest. Above 1 it would leave the canvas. */
const MIN_LENS = REST.h / LENS.h
const MARGIN = { x: 80, top: 80, bottom: 220 }
const trackHeights = { sm: 8, md: 12, lg: 18, xl: 26 }


import type {GlassViewSpec} from './glass/runtime'
type ControlPointer=PointerEvent & {currentTarget:HTMLDivElement}
export type SliderOptions={current:number;setCurrent:(value:number)=>void;areaW:number;min:number;max:number;step:number;size:'sm'|'md'|'lg'|'xl';color?:string;restFrost:number;lensScale:number;refraction:number;dispersion:number;rimIntensity:number;magnification:number;motionStretch:number;motionSmoothing:number;pressSpeed:number;pressBounce:number}
export const createSliderState=(fraction:number)=>({sim:{current:{value:{x:fraction,v:0} as Spring,press:{x:0,v:0} as Spring,stretch:0,pressed:false}},drag:{current:null as {id:number;startX:number;startFraction:number;before:number;moved:boolean}|null}})
export function sliderBehavior({current,setCurrent,areaW,min,max,step,size,color,restFrost,lensScale,refraction,dispersion,rimIntensity,magnification,motionStretch,motionSmoothing,pressSpeed,pressBounce}:SliderOptions,state:ReturnType<typeof createSliderState>){
  const unit = trackHeights[size] / TRACK
  const length = Math.max(areaW / unit, 1)
  const areaH = REST.h * unit + 8
  const fraction = max > min ? saturate((current - min) / (max - min)) : 0

  const {sim,drag}=state
  const scale = Math.min(1, Math.max(MIN_LENS, lensScale)) || 1
  const full = { ...sliderOptics, refraction, dispersion, rimIntensity, magnification }
  // At 1 nothing is scaled: the lens and its optics are the ones the slider has always had.
  const optics = scale === 1 ? full : scaleOptics(full, scale)
  const held = scale === 1 ? LENS : { w: LENS.w * scale, h: LENS.h * scale }

  const glassCenter = () => {
    const s = sim.current
    const lens = pressedLens(s.press.x, REST, held, restFrost, optics)
    const pc = saturate(s.press.x)
    const inset = lens.hx * (1 - 0.44 * pc)
    return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * scale * pc)) }
  }

  const spec:GlassViewSpec = {
    width: areaW + MARGIN.x * 2 * unit,
    height: (MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current
      const pressTarget = s.pressed ? 1 : 0
      if (reduced) {
        s.value = { x: fraction, v: 0 }
        s.press = { x: pressTarget, v: 0 }
        s.stretch = 0
        return false
      }
      const moving = stepSpring(s.value, fraction, Math.max(motionSmoothing, 0.01), 1, dt)
      // Velocity-driven squash & stretch
      const speed = s.value.v * length
      const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch))
      s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
      const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce))
      const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt)
      return moving || pressing || Math.abs(s.stretch) > 1e-4
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: MARGIN.top * unit,
        length: areaW,
        height: TRACK * unit,
        fillEnd: (MARGIN.x + s.value.x * length) * unit,
        track: tokens.track,
        accent: color ?? tokens.accent,
      })
      const { lens, x } = glassCenter()
      return {
        ...lens,
        x: MARGIN.x + x,
        y: MARGIN.top,
        stretchX: 1 + Math.abs(s.stretch),
        stretchY: 1 - Math.abs(s.stretch) * 0.45,
        shiftX: s.stretch * -60,
        // The resting thumb is a white pill in both themes; it turns to glass only while held.
        frostCenter: '#ffffff',
        frostEdge: '#e9ebef',
      }
    },
  }

  const setFraction = (f: number) => {
    const raw = min + saturate(f) * (max - min)
    setCurrent(Math.min(max, Math.max(min, Number((min + Math.round((raw - min) / step) * step).toPrecision(12)))))
  }
  const localX = (e: ControlPointer) => e.clientX - e.currentTarget.getBoundingClientRect().left

  const onPointerDown = (e: ControlPointer) => {
    if (e.button !== 0 || drag.current) return
    e.currentTarget.setPointerCapture(e.pointerId)
    sim.current.pressed = true
    const x = localX(e)
    const { lens, x: gx } = glassCenter()
    let start = fraction
    // Clicked the track rather than the glass: jump there, then drag relative to it.
    if (Math.abs(x / unit - gx) > lens.hx + 8) {
      start = x / areaW
      setFraction(start)
    }
    drag.current = { id: e.pointerId, startX: x, startFraction: start, before: current, moved: false }
    e.preventDefault()
  }
  const onPointerMove = (e: ControlPointer) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const dx = localX(e) - d.startX
    if (Math.abs(dx) > 3) d.moved = true
    setFraction(d.startFraction + dx / areaW)
  }
  const onPointerUp = (e: ControlPointer) => {
    const d = drag.current
    if (d && e.pointerId !== d.id) return
    // A touch the page took for a scroll leaves the value as it found it.
    if (d && e.type === 'pointercancel' && !d.moved) setCurrent(d.before)
    drag.current = null
    sim.current.pressed = false
  }


 return {spec,areaH,unit,fraction,onPointerDown,onPointerMove,onPointerUp}
}
