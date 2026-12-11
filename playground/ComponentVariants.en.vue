<script setup lang="ts">
import {ref} from 'vue'
import {GlassButton,GlassActionButton,GlassTabs,GlassCard,GlassBadge} from '../src'
import DemoIcon from './DemoIcon.vue'
defineProps<{kind:'button'|'action'|'tabs'|'card'}>()
const expanded=ref(false),tab=ref<string|null>('design'),vertical=ref<string|null>('design')
const save=()=>new Promise(resolve=>setTimeout(resolve,900))
const options=[{value:'design',label:'Design'},{value:'code',label:'develop'},{value:'ship',label:'publish'}]
</script>
<template>
  <details class="component-variants" @toggle="expanded=($event.target as HTMLDetailsElement).open"><summary>More variations · Materials and parameters</summary>
    <div v-if="expanded" class="variants-body" :data-variants="kind"><slot />
      <template v-if="kind==='button'">
        <section><h3>Material / material</h3><div class="variant-row"><GlassButton size="lg">Clear</GlassButton><GlassButton size="lg" material="tinted" style="background:#0759ff">Save</GlassButton><GlassButton size="lg" material="tinted" style="background:#e90040">Delete</GlassButton><GlassButton size="lg" :tint=".35">Share</GlassButton></div></section>
        <section><h3>Transparency / tint</h3><div class="variant-row tint-row"><span v-for="value in [0,.25,.5,.75,1]" :key="value" class="tint-sample"><i/><GlassButton :tint="value" size="lg">{{value}}</GlassButton></span></div></section>
        <section><h3>Size / size</h3><div class="variant-row"><GlassButton v-for="size in (['sm','md','lg','xl'] as const)" :key="size" :size="size" material="tinted" style="background:#009b73">{{size}}</GlassButton></div></section>
        <section><h3>icon / slots</h3><div class="variant-row"><GlassButton size="lg"><template #icon-start><DemoIcon name="left"/></template>Back</GlassButton><GlassButton size="lg" material="tinted" style="background:#7c15ee">Next<template #icon-end><DemoIcon/></template></GlassButton><GlassButton size="lg" material="tinted" style="background:#eea30c;color:#171717;width:48px;padding:0" aria-label="New"><DemoIcon name="plus"/></GlassButton></div></section>
        <section><h3>drag / pull</h3><div class="variant-row"><GlassButton size="lg" material="tinted" style="background:#171717">Hold and drag</GlassButton><GlassButton size="lg" :pull="false">Stays put</GlassButton><GlassButton disabled>Disabled</GlassButton></div></section>
      </template>
      <template v-else-if="kind==='action'">
        <section><h3>Material, size and automatic reset</h3><div class="variant-row"><GlassActionButton v-for="size in (['sm','md','lg'] as const)" :key="size" :size="size" :action="save" :reset-after="1800" :label="`publish / ${size}`" pending-label="Publish" success-label="Published"/></div></section>
        <section><h3>Tinted glass with custom icons</h3><div class="variant-row"><GlassActionButton label="save inspiration" pending-label="Saving" success-label="saved" :action="save" :reset-after="1800" material="tinted" style="background:#0759ff"><template #icon><DemoIcon name="plus"/></template></GlassActionButton></div></section>
      </template>
      <template v-else-if="kind==='tabs'">
        <section><h3>Size and lateral lenses</h3><div class="variant-column"><GlassTabs v-for="size in (['sm','md','lg'] as const)" :key="size" v-model="tab" :options="options" :size="size" :label="`working stage ${size}`"/></div></section>
        <section><h3>Vertical lenses and prohibited items</h3><div class="variant-row"><GlassTabs v-model="vertical" :options="options" label="vertical work stage" orientation="vertical"/><GlassTabs v-model="tab" :options="[options[0],{...options[1],disabled:true},options[2]]" label="Session with disabled option"/></div></section>
      </template>
      <template v-else>
        <section><h3>Frosted / blur</h3><div class="variant-row card-variant-row"><div v-for="blur in [0,3,10]" :key="blur" class="card-variant-scene"><i/><GlassCard :blur="blur" :tint=".35"><strong>{{blur}} px</strong><span>frosted glass</span></GlassCard></div></div></section>
        <section><h3>mobile logo / speed</h3><div class="variant-row"><div v-for="speed in [0,.4,.9]" :key="speed" class="badge-variant-scene"><GlassBadge text="inspiration" :speed="speed" :style="{background:speed===0?'#171717':speed===.4?'#0759ff':'#009b73'}"/><span>{{speed===0?'still':`${speed} Circle / seconds`}}</span></div></div></section>
      </template>
    </div>
  </details>
</template>
<style>
.component-variants{margin-top:16px;border-top:1px solid #deded8}.component-variants summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;padding:15px 0;font-size:12px;color:#555;user-select:none}.component-variants summary::-webkit-details-marker{display:none}.component-variants summary>span{font-size:10px;color:#888}.component-variants[open] summary>span{color:#171717}.variants-body{background:#ededee;border-radius:16px;padding:28px 24px;display:flex;flex-direction:column;gap:32px;color:#171717}.variants-body section{min-width:0}.variants-body h3{font:400 11px/1.5 ui-monospace,monospace;color:#666;margin:0 0 20px}.variant-row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.variant-column{display:flex;align-items:flex-start;flex-direction:column;gap:18px}.tint-sample{position:relative;display:inline-flex;align-items:center;justify-content:center;min-height:80px}.tint-sample i{position:absolute;width:70px;height:70px;border-radius:50%;background:#ff6b2e}.tint-sample .vetra-button{min-width:80px}.card-variant-scene{position:relative;width:140px;height:145px;display:flex;align-items:center;justify-content:center;background:#e5dfd2;border-radius:16px}.card-variant-scene>i{position:absolute;width:65px;height:110px;left:16px;background:#ed865c;border-radius:14px}.card-variant-scene .vetra-card{width:112px;height:110px;padding:18px;display:flex;flex-direction:column;gap:10px}.card-variant-scene strong{font-size:24px;font-weight:500}.card-variant-scene span{font-size:10px}.badge-variant-scene{position:relative;display:flex;align-items:center;gap:14px;padding:8px 0}.badge-variant-scene>span{font-size:10px;color:#666}@media(max-width:760px){.variants-body{padding:24px 16px}.variants-body .vetra-lg{font-size:14px;padding-left:18px;padding-right:18px}.variant-row{gap:12px}}
</style>
