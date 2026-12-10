import {defineComponent,h,Text,Comment,Fragment,isVNode,type VNode} from 'vue'
import GlassSwap from './components/GlassSwap.vue'
/** Preserve the original text-swap choreography for ordinary Vue text slots. */
export default defineComponent({
  name:'GlassAutoSwap',
  setup(_, {slots}){
    return()=>{
      function flatten(value:unknown):VNode[]{
        if(Array.isArray(value))return value.flatMap(flatten)
        if(isVNode(value))return value.type===Comment?[]:value.type===Fragment?flatten(value.children):[value]
        if(typeof value==='string'||typeof value==='number')return[h(Text,String(value))]
        return[]
      }
      const nodes=flatten(slots.default?.()??[])
      if(nodes.length&&nodes.every(node=>node.type===Text))return h(GlassSwap,{value:nodes.map(node=>String(node.children??'')).join('')})
      return nodes as VNode[]
    }
  }
})
