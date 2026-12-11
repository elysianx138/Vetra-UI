import {createApp} from 'vue'
import '../src/style.css'
import FourthComponents from './FourthComponents.vue'
const app=createApp(FourthComponents)
const vm=app.mount('#app')
;(window as any).__fourth=vm
;(window as any).__unmountFourth=()=>app.unmount()
