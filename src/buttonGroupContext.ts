import type {InjectionKey,ComputedRef,Ref} from 'vue'
export type GroupContext={size:ComputedRef<'sm'|'md'|'lg'>;vertical:ComputedRef<boolean>;disabled:ComputedRef<boolean>;root:Ref<HTMLElement|undefined>}
export const buttonGroupKey:InjectionKey<GroupContext>=Symbol('VetraButtonGroup')
