<script setup>
import { computed, onMounted, ref } from "vue";
import { usePilotage } from "@/composables/usePilotage";
import RevenueView from "@/views/RevenueView.vue";
import SubscriptionsView from "@/views/SubscriptionsView.vue";
import CmicrolocksView from "@/views/CmicrolocksView.vue";

const sections = [
  { id: "ca", label: "Chiffre d'affaires", component: RevenueView, icon: "M3 11l9-8 9 8M5 10v10h14V10" },
  { id: "abonnements", label: "Abonnements", component: SubscriptionsView, icon: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" },
  { id: "cmicrolocks", label: "CMicrolocks", component: CmicrolocksView, icon: "M16 2v4M8 2v4M3 10h18M5 4h14a2 2 0 012 2v13a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" },
];
const current = ref("ca");
const view = computed(() => sections.find((s) => s.id === current.value));

const pilotage = usePilotage();
onMounted(pilotage.loadAll);
</script>

<template>
  <div class="app-shell">
    <nav class="sidebar" aria-label="Rubriques">
      <span class="brand">Hizope<span> pilotage</span></span>
      <button
        v-for="s in sections"
        :key="s.id"
        type="button"
        class="nav-item"
        :class="{ active: current === s.id }"
        :aria-current="current === s.id ? 'page' : undefined"
        @click="current = s.id"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="s.icon" /></svg>
        <span>{{ s.label }}</span>
      </button>
    </nav>
    <main class="content">
      <component :is="view.component" :pilotage="pilotage" />
    </main>
  </div>
</template>
