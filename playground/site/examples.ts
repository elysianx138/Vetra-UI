export const buttonCode = `<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton } from 'vetra-ui'
import 'vetra-ui/style.css'
const saved = ref(false)
</script>

<template>
  <GlassButton size="lg" @click="saved = !saved">
    {{ saved ? '已收藏' : '收藏灵感' }}
  </GlassButton>
</template>`
export const dropdownCode = `<script setup lang="ts">
import { ref } from 'vue'
import { GlassDropdownMenu, type GlassMenuEntry } from 'vetra-ui'
import 'vetra-ui/style.css'
const selected = ref('尚未选择')
const items: GlassMenuEntry[] = [
  { id: 'copy', label: '复制' },
  { id: 'duplicate', label: '创建副本' },
  { id: 'delete', label: '删除', destructive: true },
]
</script>

<template>
  <GlassDropdownMenu label="作品操作" :items="items"
    @select="selected = $event.label ?? $event.id" />
  <p role="status">{{ selected }}</p>
</template>`
export const groupCode = `<script setup lang="ts">
import { GlassDropdownMenu, GlassButtonGroup, GlassButtonGroupItem,
  GlassButtonGroupSeparator } from 'vetra-ui'
import 'vetra-ui/style.css'
const items = [{ id: 'draft', label: '存为草稿' }, { id: 'preview', label: '预览' }]
function save() { console.log('请在这里接入保存逻辑') }
</script>

<template>
  <GlassDropdownMenu label="更多操作" :items="items" over="center">
    <template #control>
      <GlassButtonGroup label="作品操作">
        <GlassButtonGroupItem @click="save">保存</GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem popup-trigger label="更多操作">⌄</GlassButtonGroupItem>
      </GlassButtonGroup>
    </template>
  </GlassDropdownMenu>
</template>`
export const aiCode = `请在我的 Vue 3.5 项目中接入 Vetra UI。
先确认我提供的本地 tgz 路径和现有项目结构，再修改页面。
导入组件时同时导入 vetra-ui/style.css。
只使用文档中已导出的 Vue API，不使用 React、React DOM 或 React bridge。
先用 GlassButton 完成可运行示例，不生成尚未迁移的 Dialog 或 Input。
保留现有业务逻辑，把演示动作替换成我的真实函数。
完成后检查类型、构建、交互和卸载清理；说明未验证的平台。
遵守 MIT 许可，保留上游与第三方声明。`
