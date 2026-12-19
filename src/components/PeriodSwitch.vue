<script setup>
import { PERIODS } from "@/utils/periods.utils";

defineProps({ modelValue: { type: String, required: true } });
defineEmits(["update:modelValue"]);
</script>

<template>
  <div class="period-switch" role="group" aria-label="Période">
    <button
      v-for="p in PERIODS"
      :key="p.id"
      type="button"
      :aria-pressed="modelValue === p.id"
      :class="{ active: modelValue === p.id }"
      @click="$emit('update:modelValue', p.id)"
    >
      {{ p.label }}
    </button>
  </div>
</template>
