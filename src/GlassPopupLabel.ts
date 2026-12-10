import {defineComponent,h,Text,Fragment,isVNode,type VNode} from 'vue'
import GlassPopupText from './components/GlassPopupText.vue'
/** Upstream spellLabel: preserve icons, spell each ordinary text child on return. */
export default defineComponent({name:'GlassPopupLabel',setup(_, {slots}){return()=>{
  function spell(nodes:unknown):VNode[]{
    if(Array.isArray(nodes))return nodes.flatMap(spell)
    if(isVNode(nodes)){
      if(nodes.type===Fragment)return spell(nodes.children)
      if(nodes.type===Text&&String(nodes.children??'').trim())return[h(GlassPopupText,{value:String(nodes.children)})]
      return[nodes]
    }
    return[]
  }
  return spell(slots.default?.())
}}})
