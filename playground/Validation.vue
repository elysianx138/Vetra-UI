<script setup lang="ts">
import {ref,computed} from 'vue'
import {GlassSlider,GlassSwitch,GlassCheckbox,GlassSelect,GlassSlideToConfirm} from '../src'
const level=ref(4),on=ref(false),checked=ref(false),choice=ref<string|null>('a'),disabled=ref(false),mounted=ref(true),fail=ref(false),confirms=ref(0),errors=ref(0)
const options=[{value:'a',label:'Alpha'},{value:'b',label:'Beta'},{value:'blocked',label:'Blocked',disabled:true},{value:'c',label:'Charlie'},...Array.from({length:20},(_,i)=>({value:`extra-${i}`,label:`Extra ${i}`}))]
const state=computed(()=>JSON.stringify({level:level.value,on:on.value,checked:checked.value,choice:choice.value,confirms:confirms.value,errors:errors.value}))
async function confirm(){confirms.value++;await new Promise(resolve=>setTimeout(resolve,650));if(fail.value)throw new Error('expected failure')}
</script>
<template>
  <main style="max-width:700px;margin:40px auto;padding:20px;font-family:system-ui">
    <button type="button" @click="disabled=!disabled">切换禁用</button><button type="button" @click="mounted=!mounted">切换挂载</button><label><input v-model="fail" type="checkbox">动作失败</label>
    <output data-state-output>{{state}}</output>
    <form v-if="mounted" style="display:flex;flex-direction:column;gap:36px;margin-top:30px" @submit.prevent>
      <GlassSlider v-model="level" label="测试数值" name="level" :min="3" :max="9" :step=".5" :disabled="disabled"/>
      <GlassSwitch v-model="on" label="测试开关" name="enabled" :disabled="disabled" required/>
      <GlassCheckbox v-model="checked" label="测试勾选" name="checked" :disabled="disabled"/>
      <GlassSelect v-model="choice" label="测试选择" name="choice" :options="options" :disabled="disabled" required/>
      <GlassSlideToConfirm label="测试确认" :confirm="confirm" pending-label="正在确认" success-label="已确认" error-label="重试确认" :disabled="disabled" :hint="false" :shimmer="false" :reset-after="1200" @error="errors++"/>
      <button type="reset">重置表单</button><button type="submit">提交</button><button type="button">下一个焦点</button>
    </form>
  </main>
</template>
