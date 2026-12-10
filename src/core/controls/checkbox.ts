// Original Liquid Glass checkbox cap and check drawing (MIT).
import { roundRect, scaleOptics } from './glass/draw'
import { PRESS, pressedLens, saturate, sliderOptics, stepSpring, type Spring } from './glass/physics'
import type { GlassTokens } from './glass/tokens'
const boxSizes = { sm: 18, md: 22, lg: 28 }
// A 100-unit glass cap over a recessed box.
const BOX = 100
const MARGIN = { x: 40, top: 40, bottom: 120 }
// The cap overhangs the box and bends it at rest too, so the glass always reads as glass.
const CAP = 1.2
const REST_BEND = 0.55


import type {GlassViewSpec} from './glass/runtime'
export const createCheckboxState=(on:boolean)=>({current:{fill:{x:on?1:0,v:0} as Spring,press:{x:0,v:0} as Spring}})
export type CheckboxOptions={box:number;radius:number;on:boolean;pressed:()=>boolean;swell:number;color?:string}
export function checkboxSpec({box,radius,on,pressed,swell,color}:CheckboxOptions,state:ReturnType<typeof createCheckboxState>){
function drawMark(ctx:CanvasRenderingContext2D, progress:number, cx:number, cy:number, b:number, _tokens:GlassTokens) {
      if (progress <= 0.02) return
      // The check stroke draws itself in as the fill arrives.
      const pts = [
        [-0.27, 0.02],
        [-0.08, 0.2],
        [0.29, -0.2],
      ].map(([px, py]) => [cx + px * b, cy + py * b])
      const l1 = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])
      const l2 = Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])
      ctx.save()
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = b * 0.13
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.setLineDash([l1 + l2, l1 + l2])
      ctx.lineDashOffset = (l1 + l2) * (1 - progress)
      ctx.beginPath()
      ctx.moveTo(pts[0][0], pts[0][1])
      ctx.lineTo(pts[1][0], pts[1][1])
      ctx.lineTo(pts[2][0], pts[2][1])
      ctx.stroke()
      ctx.restore()
    }
  const unit = box / BOX
  const sim = state
  const size = { width: (BOX + MARGIN.x * 2) * unit, height: (BOX + MARGIN.top + MARGIN.bottom) * unit }

  const spec:GlassViewSpec = {
    ...size,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current
      if (reduced) {
        s.fill = { x: on ? 1 : 0, v: 0 }
        s.press = { x: pressed() ? 1 : 0, v: 0 }
        return false
      }
      const a = stepSpring(s.fill, on ? 1 : 0, 18, 1, dt)
      const b = stepSpring(s.press, pressed() ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
      return a || b
    },
    draw(bg, _fg, tokens) {
      const s = sim.current
      const x = MARGIN.x * unit
      const y = MARGIN.top * unit
      const r = (radius / BOX) * box
      // Recessed box, accent fill, then the mark — all beneath the glass.
      roundRect(bg, x, y, box, box, r)
      bg.fillStyle = tokens.well
      bg.fill()
      const p = saturate(s.fill.x)
      if (p > 0) {
        bg.save()
        bg.globalAlpha = p
        roundRect(bg, x, y, box, box, r)
        bg.fillStyle = color ?? tokens.accent
        bg.fill()
        drawMark(bg, p, x + box / 2, y + box / 2, box, tokens)
        bg.restore()
      }
      const scaled = scaleOptics(sliderOptics, (BOX * CAP * swell) / 120)
      const o = { ...scaled, restRefraction: scaled.refraction * REST_BEND, cornerRadius: radius * CAP * swell }
      const lens = pressedLens(s.press.x, { w: BOX * CAP, h: BOX * CAP }, { w: BOX * CAP * swell, h: BOX * CAP * swell }, 0, o)
      lens.radius = radius * (lens.hy / (BOX / 2))
      return { ...lens, x: MARGIN.x + BOX / 2, y: MARGIN.top + BOX / 2, stretchX: 1, stretchY: 1, shiftX: 0 }
    },
  }

 return {spec,unit,size}
}
