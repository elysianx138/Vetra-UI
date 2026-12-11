import { shallowRef, watch } from 'vue'
export type GlassToastData={id:string;title:string;type?:'success'|'info'|'warning'|'error'|'loading';description?:string;duration?:number;action?:{label:string;onClick:()=>void|Promise<void>}}
/** Create per application/request; no shared SSR queue. */
export type GlassToastContent=Omit<GlassToastData,'id'>
export function createGlassToaster(){
 const items=shallowRef<GlassToastData[]>([]);let count=0
 function push(data:GlassToastContent & {id?:string}){const id=data.id??`toast-${++count}`;items.value=[{...data,id},...items.value.filter(t=>t.id!==id)];return id}
 function dismiss(id?:string){items.value=id?items.value.filter(t=>t.id!==id):[]}
 function update(id:string,patch:Partial<GlassToastContent>){if(!items.value.some(t=>t.id===id))return false;items.value=items.value.map(t=>t.id===id?{...t,...patch}:t);return true}
 async function promise<T>(work:Promise<T>|(()=>Promise<T>),messages:{loading:string;success:string|GlassToastContent|((value:T)=>string|GlassToastContent);error:string|GlassToastContent|((error:unknown)=>string|GlassToastContent)}){
  const id=push({title:messages.loading,type:'loading',duration:0})
  try{const result=await(typeof work==='function'?work():work);const content=typeof messages.success==='function'?messages.success(result):messages.success;update(id,{...(typeof content==='string'?{title:content}:content),type:'success',duration:5000});return result}
  catch(error){const content=typeof messages.error==='function'?messages.error(error):messages.error;update(id,{...(typeof content==='string'?{title:content}:content),type:'error',duration:5000});throw error}
 }
 return {items,push,dismiss,update,promise}
}
export type GlassToasterController=ReturnType<typeof createGlassToaster>

// Mounted regions only; registering never runs during SSR.
const stands=new Set<{controller:GlassToasterController;place:()=>string}>()
export function registerToastStand(controller:GlassToasterController,place:()=>string){
 const own={controller,place};stands.add(own);let ids=new Set(controller.items.value.map(t=>t.id))
 const release=watch(controller.items,list=>{const added=list.some(t=>!ids.has(t.id));ids=new Set(list.map(t=>t.id));if(added)for(const stand of stands)if(stand!==own&&stand.controller!==controller&&stand.place()!==place())stand.controller.dismiss()},{flush:'sync'})
 return ()=>{release();stands.delete(own)}
}
