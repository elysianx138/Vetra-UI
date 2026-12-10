import { onMounted, onBeforeUnmount, ref, watchEffect, type Ref } from 'vue'
import type { GlassViewHandle, GlassViewSpec } from './core/controls/glass/runtime'

/** Vue lifecycle for the original, separate controls renderer. No physics in this adapter. */
export function useControlCanvas(canvas: Ref<HTMLCanvasElement | undefined>, spec: () => GlassViewSpec) {
  const ready = ref(false)
  let view: GlassViewHandle | undefined
  let disposed = false
  watchEffect(() => { spec(); view?.invalidate() }, { flush: 'post' })
  onMounted(async () => {
    try {
      const { getGlassRuntime } = await import('./core/controls/glass/runtime')
      if (disposed || !canvas.value) return
      const runtime = await getGlassRuntime()
      if (disposed || !canvas.value) return
      const handle = await runtime.createView(canvas.value, spec)
      if (disposed) { handle.dispose(); return }
      view = handle
      ready.value = true
    } catch { if (!disposed) ready.value = false }
  })
  onBeforeUnmount(() => { disposed = true; view?.dispose(); view = undefined })
  return { ready, invalidate: () => view?.invalidate() }
}
