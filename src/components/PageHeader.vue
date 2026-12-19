<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: "" },
  env: { type: String, required: true },
});
defineEmits(["update:env"]);
</script>

<template>
  <header class="page-head">
    <div class="page-head-title">
      <h1>{{ title }}</h1>
      <span class="muted">{{ subtitle }}</span>
    </div>
    <div class="page-head-tools">
      <slot />
      <div class="env-toggle" role="group" aria-label="Environnement">
        <button type="button" :class="{ active: env === 'live' }" :aria-pressed="env === 'live'" @click="$emit('update:env', 'live')">Production</button>
        <button type="button" :class="{ active: env === 'test' }" :aria-pressed="env === 'test'" @click="$emit('update:env', 'test')">Test</button>
      </div>
    </div>
  </header>
  <div v-if="env === 'test'" class="test-banner">
    ⚠ Mode test — ces montants sont des paiements de test Stripe, pas de l'argent réel.
  </div>
</template>
