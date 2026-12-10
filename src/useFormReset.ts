import { onMounted, onBeforeUnmount, type Ref } from 'vue'
/** Restore a component's initial model when its native form resets. */
export function useFormReset(element: Ref<HTMLElement | undefined>, reset: () => void) {
  let form: HTMLFormElement | null | undefined
  let alive = true
  const listener = (event: Event) => queueMicrotask(() => { if (alive && !event.defaultPrevented) reset() })
  onMounted(() => { form = element.value?.closest('form'); form?.addEventListener('reset', listener) })
  onBeforeUnmount(() => { alive = false; form?.removeEventListener('reset', listener) })
}
