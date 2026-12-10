<script setup lang="ts">
import {ref} from 'vue'
import {GlassButton,GlassActionButton,GlassTabs,GlassCard,GlassBadge} from '../src'
import DemoIcon from './DemoIcon.vue'
defineProps<{kind:'button'|'action'|'tabs'|'card'}>()
const expanded=ref(false),tab=ref<string|null>('design'),vertical=ref<string|null>('design')
const save=()=>new Promise(resolve=>setTimeout(resolve,900))
const options=[{value:'design',label:'设计'},{value:'code',label:'开发'},{value:'ship',label:'发布'}]
</script>
<template>
  <details class="component-variants" @toggle="expanded=($event.target as HTMLDetailsElement).open"><summary>更多变体 <span>材质与参数 ↗</span></summary>
    <div v-if="expanded" class="variants-body" :data-variants="kind">
      <template v-if="kind==='button'">
        <section><h3>材质 / material</h3><div class="variant-row"><GlassButton size="lg">Clear</GlassButton><GlassButton size="lg" material="tinted" style="background:#0759ff">Save</GlassButton><GlassButton size="lg" material="tinted" style="background:#e90040">Delete</GlassButton><GlassButton size="lg" :tint=".35">Share</GlassButton></div></section>
        <section><h3>透明度 / tint</h3><div class="variant-row tint-row"><span v-for="value in [0,.25,.5,.75,1]" :key="value" class="tint-sample"><i/><GlassButton :tint="value" size="lg">{{value}}</GlassButton></span></div></section>
        <section><h3>尺寸 / size</h3><div class="variant-row"><GlassButton v-for="size in (['sm','md','lg','xl'] as const)" :key="size" :size="size" material="tinted" style="background:#009b73">{{size}}</GlassButton></div></section>
        <section><h3>图标 / slots</h3><div class="variant-row"><GlassButton size="lg"><template #icon-start><DemoIcon name="left"/></template>Back</GlassButton><GlassButton size="lg" material="tinted" style="background:#7c15ee">Next<template #icon-end><DemoIcon/></template></GlassButton><GlassButton size="lg" material="tinted" style="background:#eea30c;color:#171717;width:48px;padding:0" aria-label="新增"><DemoIcon name="plus"/></GlassButton></div></section>
        <section><h3>拖拽 / pull</h3><div class="variant-row"><GlassButton size="lg" material="tinted" style="background:#171717">Hold and drag</GlassButton><GlassButton size="lg" :pull="false">Stays put</GlassButton><GlassButton disabled>Disabled</GlassButton></div></section>
      </template>
      <template v-else-if="kind==='action'">
        <section><h3>材质、尺寸与自动复位</h3><div class="variant-row"><GlassActionButton v-for="size in (['sm','md','lg'] as const)" :key="size" :size="size" :action="save" :reset-after="1800" :label="`发布 / ${size}`" pending-label="发布中" success-label="已发布"/></div></section>
        <section><h3>有色玻璃与自定义图标</h3><div class="variant-row"><GlassActionButton label="保存灵感" pending-label="保存中" success-label="已保存" :action="save" :reset-after="1800" material="tinted" style="background:#0759ff"><template #icon><DemoIcon name="plus"/></template></GlassActionButton></div></section>
      </template>
      <template v-else-if="kind==='tabs'">
        <section><h3>尺寸与横向镜片</h3><div class="variant-column"><GlassTabs v-for="size in (['sm','md','lg'] as const)" :key="size" v-model="tab" :options="options" :size="size" :label="`工作阶段 ${size}`"/></div></section>
        <section><h3>纵向镜片与禁用项</h3><div class="variant-row"><GlassTabs v-model="vertical" :options="options" label="纵向工作阶段" orientation="vertical"/><GlassTabs v-model="tab" :options="[options[0],{...options[1],disabled:true},options[2]]" label="包含禁用选项的工作阶段"/></div></section>
      </template>
      <template v-else>
        <section><h3>磨砂 / blur</h3><div class="variant-row card-variant-row"><div v-for="blur in [0,3,10]" :key="blur" class="card-variant-scene"><i/><GlassCard :blur="blur" :tint=".35"><strong>{{blur}} px</strong><span>玻璃磨砂</span></GlassCard></div></div></section>
        <section><h3>流动徽标 / speed</h3><div class="variant-row"><div v-for="speed in [0,.4,.9]" :key="speed" class="badge-variant-scene"><GlassBadge text="灵感" :speed="speed" :style="{background:speed===0?'#171717':speed===.4?'#0759ff':'#009b73'}"/><span>{{speed===0?'静止':`${speed} 圈 / 秒`}}</span></div></div></section>
      </template>
    </div>
  </details>
</template>
<style>
.component-variants{margin-top:16px;border-top:1px solid #deded8}.component-variants summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;padding:15px 0;font-size:12px;color:#555;user-select:none}.component-variants summary::-webkit-details-marker{display:none}.component-variants summary>span{font-size:10px;color:#888}.component-variants[open] summary>span{color:#171717}.variants-body{background:#ededee;border-radius:16px;padding:28px 24px;display:flex;flex-direction:column;gap:32px;color:#171717}.variants-body section{min-width:0}.variants-body h3{font:400 11px/1.5 ui-monospace,monospace;color:#666;margin:0 0 20px}.variant-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.variant-column{display:flex;align-items:flex-start;flex-direction:column;gap:18px}.tint-sample{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:80px}.tint-sample i{position:absolute;width:70px;height:70px;border-radius:50%;background:#ff6b2e}.tint-sample .vetra-button{min-width:80px}.card-variant-scene{position:relative;width:140px;height:145px;display:flex;align-items:center;justify-content:center;background:#e5dfd2;border-radius:16px}.card-variant-scene>i{position:absolute;width:65px;height:110px;left:16px;background:#ed865c;border-radius:14px}.card-variant-scene .vetra-card{width:112px;height:110px;padding:18px;display:flex;flex-direction:column;gap:10px}.card-variant-scene strong{font-size:24px;font-weight:500}.card-variant-scene span{font-size:10px}.badge-variant-scene{position:relative;display:flex;align-items:center;gap:14px;padding:8px 0}.badge-variant-scene>span{font-size:10px;color:#666}@media(max-width:760px){.variants-body{padding:24px 16px}.variants-body .vetra-lg{font-size:14px;padding-left:18px;padding-right:18px}.variant-row{gap:12px}}
</style>
