<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { GlassButton, GlassSlider, GlassCard, GlassTabs } from '../../src'
import { water } from './water'
import garden from './garden.webp'

const props=defineProps<{ embedded?:boolean; english?:boolean }>()
const picker=ref<HTMLInputElement>()
const t=(zh:string,en:string)=>props.english?en:zh
const songs=ref(['Raked Light','Stone, Then Water','Moss Hours','Late Koi'].map((title,i)=>({
  title, artist:'Kiln & Moss', url:new URL(`./${i}.mp3`,import.meta.url).href,
  duration:[80.64,71.04,87.36,76.8][i]
})))
const index=ref(0), current=computed(()=>songs.value[index.value])
const mode=ref<string|null>('list')
const modes=computed(()=>[
  { value:'list', label:t('列表','List') },
  { value:'one', label:t('单曲','One') },
  { value:'shuffle', label:t('随机','Shuffle') }
])
const queue=computed(()=>{
  const order=songs.value.map((_,i)=>(index.value+i+1)%songs.value.length).slice(0,-1)
  if(mode.value==='shuffle'){
    for(let i=order.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      const swap=order[i]
      order[i]=order[j]
      order[j]=swap
    }
  }
  return order
})
const audio=ref<HTMLAudioElement>(),photo=ref<HTMLImageElement>(),canvas=ref<HTMLCanvasElement>()
const playing=ref(false), elapsed=ref(0), volume=ref(.68), muted=ref(false), error=ref('')
const time=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
let surface:ReturnType<typeof water>
let alive=true
onMounted(()=>{
  audio.value!.volume=volume.value
  surface=water(canvas.value!,photo.value!)
})
onBeforeUnmount(()=>{
  alive=false
  surface?.dispose()
  audio.value?.pause()
  for(const song of songs.value) if(song.url.startsWith('blob:'))URL.revokeObjectURL(song.url)
})
async function play(){
  error.value=''
  try{await audio.value!.play()}
  catch(e){if(alive&&(e as Error).name!=='AbortError')error.value=t('无法播放，请换一首音频','Cannot play this track')}
}
function choose(i:number = index.value){
  index.value=(i+songs.value.length)%songs.value.length
  elapsed.value=0
  audio.value!.src=current.value.url
  void play()
}
function add(e:Event){
  const input=e.target as HTMLInputElement
  const start=songs.value.length
  for(const file of input.files??[]){
    songs.value.push({title:file.name.replace(/\.[^.]+$/,''),artist:t('本地音乐','Local music'),url:URL.createObjectURL(file),duration:0})
  }
  input.value=''
  if(songs.value.length>start)choose(start)
}
function adjust(value:number){
  audio.value!.muted=muted.value=false
  audio.value!.volume=volume.value=value
}
function seek(value:number){
  if(!audio.value || !Number.isFinite(audio.value.duration))return
  audio.value.currentTime=elapsed.value=Math.max(0,Math.min(value,audio.value.duration))
}
</script>
<template>
<main :class="{ embedded }">
  <img ref="photo" class="garden" :src="garden" alt="">
  <audio ref="audio" :src="songs[0].url" preload="metadata" @playing="playing=true" @pause="playing=false"
    @timeupdate="elapsed=($event.target as HTMLAudioElement).currentTime" @loadedmetadata="current.duration=Number.isFinite(($event.target as HTMLAudioElement).duration)?($event.target as HTMLAudioElement).duration:0"
     :loop="mode==='one'" @ended="choose(queue[0])"  @error="error=t('无法播放，请换一首音频','Cannot play this track')"/>
  <GlassCard class="panel" :tint="0.12" :blur="0" @pointermove="surface?.trace($event)" @pointerdown="surface?.trace($event)"
    @pointerleave="surface?.leave()" @pointercancel="surface?.leave()">
    <canvas class="water" ref="canvas" aria-hidden="true"/>
    <div class="controls">
      <div class="meter" aria-hidden="true"><i v-for="n in 16" :key="n" :class="{active:playing}" :style="{animationDelay:-n*.27+'s'}"/></div>
      <output>{{ time(elapsed) }}</output>
      <GlassSlider name="seek" :label="t('播放进度','Position')" theme="dark" color="#ffc16a" :show-value="false"
        :max="current.duration" :step=".1" :model-value="elapsed" @update:model-value="seek" />
      <div class="times"><span>{{ time(elapsed) }}</span><span>−{{ time(Math.max(0,current.duration-elapsed)) }}</span></div>
      <nav>
        <GlassButton :tint=".22" :aria-label="t('上一首','Previous track')"  @click="choose(index-1)"><svg viewBox="0 0 24 24"><path d="M12 5v14L2 12zm10 0v14l-10-7z"/></svg></GlassButton>
        <GlassButton class="play" size="xl" :aria-label="playing?t('暂停','Pause'):t('播放','Play')" @click="playing?audio!.pause():play()">
          <svg viewBox="0 0 24 24"><path :d="playing?'M5 4h5v16H5zm9 0h5v16h-5z':'M6 4Q6 2 8 3L21 11Q23 12 21 13L8 21Q6 22 6 20Z'"/></svg>
        </GlassButton>
        <GlassButton :tint=".22" :aria-label="t('下一首','Next track')"  @click="choose(queue[0])"><svg viewBox="0 0 24 24"><path d="M2 5v14l10-7zm10 0v14l10-7z"/></svg></GlassButton>
      </nav>
      <GlassTabs class="modes" v-model="mode" size="sm" :options="modes" :label="t('播放模式','Playback mode')" />
      <div class="volume">
        <GlassButton :tint=".22" :aria-label="muted?t('取消静音','Unmute'):t('静音','Mute')" @click="audio!.muted=muted=!muted"><svg viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3z"/><path fill="none" stroke="currentColor" stroke-width="1.7" :d="muted||!volume?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14'"/></svg></GlassButton>
        <div>Volume {{ muted?0:Math.round(volume*100) }}%<small>Every note lands on the glass.</small>
        <GlassSlider name="volume" :label="t('音量','Volume')" theme="dark" size="sm" color="#eee7db" :show-value="false"
          :max="1" :step=".01" :model-value="muted?0:volume" @update:model-value="adjust" /></div>
      </div>
      <p role="alert"  v-if="error">{{ error }}</p>
    </div>
    <div class="info">
      <small>NOW LISTENING</small>
      <h1 aria-live="polite">{{ current.title }}</h1>
      <div>{{ current.artist }}<span v-if="index<4"> · Garden Hours</span></div>
      <input ref="picker" type="file" accept="audio/*" multiple hidden @change="add">
      <GlassButton class="import" :tint=".25" @click="picker?.click()"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 4v16M4 12h16"/></svg>{{ t('添加本地音乐','Add local music') }}</GlassButton>
      <h2>Up Next</h2>
      <div class="queue">
        <GlassButton :tint=".22" v-for="i in queue" :key="i" @click="choose(i)">
          <img :src="garden" alt="" :class="'cover'+i%4"><span>{{ songs[i].title }}</span><small>{{ songs[i].duration?time(songs[i].duration):'–:––' }}</small>
        </GlassButton>
      </div>
    </div>
  </GlassCard>
</main>
</template>
<style scoped src="./player.css"></style>
