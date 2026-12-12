<script setup lang="ts">
import garden from '../music/garden.webp'
defineProps<{ english: boolean }>()
</script>

<template>
  <section class="application-templates">
    <p class="lead">{{ english ? 'Complete application scenes built with Vetra UI. Explore a template and make it your own.' : '用 Vetra UI 组件组合成完整应用场景，找到灵感，再改成自己的产品。' }}</p>
    <a class="application-card" href="#/music">
      <div class="application-cover">
        <img :src="garden" alt="" />
        <div class="application-mini" aria-hidden="true"><span>0:48<br><b>◀　▶　▶</b></span><span>NOW LISTENING<strong>Raked Light</strong><small>Kiln &amp; Moss · Garden Hours</small><i></i><small>Stone, Then Water<br>Moss Hours<br>Late Koi</small></span></div>
        <span class="application-open">{{ english ? 'Open demo ↗' : '打开演示 ↗' }}</span>
      </div>
      <div class="application-description">
        <small>{{ english ? 'MUSIC / INTERACTIVE DEMO' : '音乐 / 可交互演示' }}</small>
        <h2>{{ english ? 'Music player' : '音乐播放器' }} <span aria-hidden="true">↗</span></h2>
        <p>{{ english ? 'Liquid glass controls, water refraction and a working playlist. Play the sample tracks or import your own music.' : '液态玻璃控件、水波折射与真实播放队列。试听内置曲目，或导入你自己的音乐。' }}</p>
        <span class="application-tags">GlassCard · GlassButton · GlassSlider · GlassTabs</span>
      </div>
    </a>
    <p><a href="https://github.com/elysianx138/Vetra-UI/blob/main/docs/MUSIC_TEMPLATE.md">{{ english ? 'Source and customization guide ↗' : '源码与内容替换说明 ↗' }}</a></p>
  </section>
</template>

<style scoped>
.application-templates{padding-bottom:40px}.application-card{display:block;max-width:690px;margin-top:32px;border:1px solid var(--line,#ddd);border-radius:20px;overflow:hidden;text-decoration:none;background:var(--page,#faf9f6)}.application-cover{position:relative;isolation:isolate;aspect-ratio:16/9;display:grid;place-items:center;color:white;background:#111;overflow:hidden}.application-cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}.application-mini{display:flex;gap:35px;width:70%;padding:28px 24px;background:linear-gradient(100deg,#070708f5,#08090c66);border:1px solid #ffffff60;border-radius:18px;box-shadow:0 12px 35px #0005;font-size:8px;line-height:1.9}.application-mini>span:first-child{font-size:24px;color:#ffc16a}.application-mini b{font-size:10px;color:#fff}.application-mini strong{display:block;font-size:21px;line-height:1.4;font-weight:500}.application-mini small{font-size:8px}.application-mini i{display:block;height:1px;background:#fff4;margin:12px 0}.application-open{position:absolute;bottom:14px;right:16px;padding:5px 12px;border-radius:20px;background:#101116d9;color:white;font-size:12px}.application-description{padding:24px 28px}.application-description>small{font-size:10px;letter-spacing:1.5px;color:#777}.application-description h2{font-size:24px;margin:10px 0 12px;display:flex;justify-content:space-between}.application-description p{font-size:14px;line-height:1.8;margin:0 0 16px;color:#70736e}.application-tags{font-size:11px;color:#777}.application-card:hover{border-color:#899a8d}.application-card:focus-visible{outline:3px solid #446e56;outline-offset:5px}@media(max-width:500px){.application-mini{gap:18px;padding:20px 16px;width:80%}.application-mini strong{font-size:17px}.application-description{padding:20px}.application-open{font-size:10px;bottom:8px;right:10px}}
</style>
