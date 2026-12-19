<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  sub: { type: String, default: "" },
  hero: { type: Boolean, default: false },
});
</script>

<template>
  <div class="kpi" :class="{ hero }">
    <span class="kpi-label">{{ label }}</span>
    <span class="kpi-value">{{ value }}</span>
    <span v-if="sub" class="kpi-sub">{{ sub }}</span>
  </div>
</template>
