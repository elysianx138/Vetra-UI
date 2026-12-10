import { ref, onMounted, onBeforeUnmount, watch, nextTick, useId, type Ref } from 'vue'
import { createMorph, POPUP_CSS, type GlassPopupOpening, type GlassPopupFrom } from './core/popup'
import { getGlassEngine, type GlassTempo } from './core/engine'

export type PopupSide = 'top'|'bottom'|'left'|'right'
export type PopupOptions = {
  opening: GlassPopupOpening; from?: GlassPopupFrom; tempo?: GlassTempo
  side?: PopupSide; align?: 'start'|'center'|'end'; sideOffset?: number
  over?: 'center'|'edge'; width?: number; disabled?: boolean
}
/** Vue positioning, top-layer and lifetime around the unchanged upstream morph controller. */
export function usePopupSurface(
  trigger:Ref<HTMLElement|undefined>,anchor:Ref<HTMLCanvasElement|undefined>,panel:Ref<HTMLElement|undefined>,
  surface:Ref<HTMLCanvasElement|undefined>,hold:Ref<HTMLElement|undefined>,shadow:Ref<HTMLElement|undefined>,
  options:()=>PopupOptions, onOpen?:(opened:boolean)=>void,
) {
  const id=useId(),hydrated=ref(false),open=ref(false),closing=ref(false),side=ref<PopupSide>('bottom')
  let popup:ReturnType<typeof createMorph>|undefined,untrigger:(()=>void)|undefined,unpanel:(()=>void)|undefined,unfollow:(()=>void)|undefined
  let observer:ResizeObserver|undefined,timer:ReturnType<typeof setTimeout>|undefined,generation=0,alive=true,returnFocus:HTMLElement|undefined
  const contains=(event:Event)=>event.composedPath().some(node=>node===trigger.value||node===panel.value||(node instanceof HTMLElement&&node.dataset.vetraPopupOwner===id))
  function position(){
    if(!open.value&&!closing.value)return
    const el=anchor.value?.parentElement??trigger.value,box=panel.value;if(!el||!box)return
    const opt=options(),a=el.getBoundingClientRect(),width=Math.min(opt.width??176,innerWidth-24)
    if(box.style.width!==`${width}px`)box.style.width=`${width}px`
    // Absolute glass canvases extend beyond the panel; their scroll overflow is not its layout height.
    const height=Math.min(box.offsetHeight,innerHeight-24),offset=opt.sideOffset??(opt.opening==='stretch'?12:8)
    let next=opt.side??'bottom',left=a.left,top=a.bottom+offset
    if(opt.over){
      next=opt.side==='top'?'top':'bottom'
      top=opt.over==='center'?a.top+(a.height-height)/2:next==='bottom'?a.top:a.bottom-height
      left=opt.align==='start'?a.left:opt.align==='end'?a.right-width:a.left+(a.width-width)/2
      if(opt.over==='edge'&&next==='bottom'&&top+height>innerHeight-12&&a.bottom-height>=12){next='top';top=a.bottom-height}
      else if(opt.over==='edge'&&next==='top'&&top<12&&a.top+height<=innerHeight-12){next='bottom';top=a.top}
    }else{
      if(next==='bottom'&&a.bottom+offset+height>innerHeight-12&&a.top-offset>=height)next='top'
      else if(next==='top'&&a.top-offset-height<12&&innerHeight-a.bottom-offset>=height)next='bottom'
      else if(next==='right'&&a.right+offset+width>innerWidth-12&&a.left-offset>=width)next='left'
      else if(next==='left'&&a.left-offset-width<12&&innerWidth-a.right-offset>=width)next='right'
      if(next==='top'||next==='bottom'){
        left=opt.align==='start'?a.left:opt.align==='end'?a.right-width:a.left+(a.width-width)/2
        top=next==='bottom'?a.bottom+offset:a.top-offset-height
      }else{
        left=next==='right'?a.right+offset:a.left-offset-width
        top=opt.align==='end'?a.bottom-height:opt.align==='center'?a.top+(a.height-height)/2:a.top
      }
    }
    left=Math.max(12,Math.min(innerWidth-width-12,left));top=Math.max(12,Math.min(innerHeight-height-12,top))
    for(const [key,value]of Object.entries({left:`${left}px`,top:`${top}px`,maxHeight:`${innerHeight-24}px`}))if(box.style[key as 'left']!==value)box.style[key as 'left']=value
    if(box.dataset.side!==next)box.dataset.side=next;side.value=next
  }
  function follow(){
    unfollow?.();let still=0,last=''
    unfollow=getGlassEngine()?.drive(dt=>{
      if(!open.value&&!closing.value)return false
      const rect=(anchor.value?.parentElement??trigger.value)?.getBoundingClientRect(),key=rect?`${rect.left.toFixed(2)}:${rect.top.toFixed(2)}:${rect.width.toFixed(2)}:${rect.height.toFixed(2)}`:''
      still=last===key?still+dt:0;last=key;position();return still<.25
    })
  }
  async function show(){
    if(options().disabled||!alive)return
    generation++;clearTimeout(timer);returnFocus=document.activeElement instanceof HTMLElement?document.activeElement:trigger.value
    open.value=true;closing.value=false;onOpen?.(true);await nextTick()
    if(!alive||!open.value||!panel.value)return
    if(typeof panel.value.showPopover==='function'){if(!panel.value.matches(':popover-open'))panel.value.showPopover()}
    else panel.value.style.display='block'
    position()
    if(!unpanel&&popup&&surface.value&&hold.value&&shadow.value)unpanel=popup.setPanel(surface.value,hold.value,shadow.value)
    follow()
  }
  function finish(turn:number){
    if(!alive||generation!==turn||open.value)return
    closing.value=false;clearTimeout(timer);unfollow?.();unfollow=undefined
    if(panel.value&&typeof panel.value.hidePopover==='function'){if(panel.value.matches(':popover-open'))panel.value.hidePopover()}
    else if(panel.value)panel.value.style.display='none'
  }
  async function close(restore=true){
    if(!open.value)return
    open.value=false;closing.value=true;onOpen?.(false);const turn=++generation
    if(restore)(trigger.value??returnFocus)?.focus({preventScroll:true})
    await nextTick();if(!alive||turn!==generation||open.value)return
    const animations=hold.value?.getAnimations()??[]
    if(animations.length)void Promise.allSettled(animations.map(a=>a.finished)).then(()=>finish(turn))
    else timer=setTimeout(()=>finish(turn),matchMedia('(prefers-reduced-motion: reduce)').matches?0:180)
    follow()
  }
  function outside(event:Event){if(open.value&&!contains(event))void close(false)}
  watch(()=>options().tempo,value=>popup?.setTempo(value))
  watch(()=>[options().width,options().side,options().align,options().sideOffset,options().over],position,{flush:'post'})
  watch(()=>options().disabled,value=>{if(value)void close()})
  onMounted(async()=>{
    if(!document.querySelector('style[data-vetra-popup]')){const style=document.createElement('style');style.dataset.vetraPopup='';style.textContent=POPUP_CSS;document.head.append(style)}
    const opt=options();popup=createMorph(false,opt.opening,opt.from??'top');popup.setTempo(opt.tempo)
    if(anchor.value)untrigger=popup.setTrigger(anchor.value)
    hydrated.value=true;await nextTick();if(!alive)return
    observer=new ResizeObserver(position);if(anchor.value?.parentElement)observer.observe(anchor.value.parentElement);if(panel.value)observer.observe(panel.value)
    document.addEventListener('pointerdown',outside,true);document.addEventListener('focusin',outside,true)
    window.addEventListener('resize',position);window.addEventListener('scroll',position,true)
  })
  onBeforeUnmount(()=>{alive=false;generation++;clearTimeout(timer);unfollow?.();observer?.disconnect();unpanel?.();untrigger?.();document.removeEventListener('pointerdown',outside,true);document.removeEventListener('focusin',outside,true);window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true)})
  return {id,hydrated,open,closing,side,show,close,position,toggle:()=>open.value?close():show()}
}
