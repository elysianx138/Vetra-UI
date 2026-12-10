export type GlassMenuEntry={
  id:string;label?:string;type?:'item'|'separator'|'label'|'checkbox'|'radio'|'submenu'
  disabled?:boolean;destructive?:boolean;shortcut?:string;closeOnSelect?:boolean
  group?:string;value?:string;children?:readonly GlassMenuEntry[];action?:()=>unknown
}
