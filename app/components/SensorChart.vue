<script setup lang="ts">
const { values, color = '#3b785a', max = 100 } = defineProps<{ values: number[]; color?: string; max?: number }>()
const points = computed(() => values.map((v, i) => `${i * 200 / Math.max(1, values.length - 1)},${48 - Math.min(1, v / max) * 42}`).join(' '))
</script>
<template><svg viewBox="0 0 200 52" preserveAspectRatio="none" class="sparkline" aria-hidden="true"><path d="M0 48H200M0 24H200" stroke="currentColor" opacity=".08" fill="none"/><polygon v-if="values.length > 1" :points="`0,52 ${points} 200,52`" :fill="color" opacity=".07"/><polyline :points="points" fill="none" :stroke="color" stroke-width="1.8" vector-effect="non-scaling-stroke"/></svg></template>
