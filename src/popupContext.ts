import type { InjectionKey, Ref, ComputedRef } from 'vue'

/** A group's first canvas anchors the popup; its trigger remains a toolbar button. */
export type PopupContext = {
  anchor: Ref<HTMLCanvasElement | undefined>
  trigger: Ref<HTMLElement | undefined>
  open: Ref<boolean>
  disabled: ComputedRef<boolean>
  id: string
  label: string
  kind: 'menu' | 'dialog'
  toggle: () => Promise<void>
  keydown: (event: KeyboardEvent) => void
}
export const popupKey: InjectionKey<PopupContext> = Symbol('VetraPopup')
