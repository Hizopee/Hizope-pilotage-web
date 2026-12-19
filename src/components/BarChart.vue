<script setup>
import { computed } from "vue";
import { barHeight } from "@/utils/periods.utils";

// bars : [{ label, value, display }] — la dernière barre est mise en avant.
const props = defineProps({
  bars: { type: Array, required: true },
  ariaLabel: { type: String, required: true },
});
const max = computed(() => Math.max(0, ...props.bars.map((b) => b.value)));
</script>

<template>
  <div class="bar-chart" role="img" :aria-label="ariaLabel">
    <div v-for="(bar, i) in bars" :key="bar.label" class="bar-col">
      <span class="bar-value">{{ bar.display }}</span>
      <div class="bar" :class="{ last: i === bars.length - 1 }" :style="{ height: barHeight(bar.value, max) + 'px' }"></div>
      <span class="bar-label" :class="{ last: i === bars.length - 1 }">{{ bar.label }}</span>
    </div>
  </div>
</template>
