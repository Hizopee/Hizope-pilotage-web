<script setup>
import { computed } from "vue";
import PageHeader from "@/components/PageHeader.vue";
import KpiCard from "@/components/KpiCard.vue";
import BarChart from "@/components/BarChart.vue";
import { money, moneyRound, formatDateTime } from "@/utils/format.utils";
import { monthLabel, monthShort } from "@/utils/periods.utils";

const props = defineProps({ pilotage: { type: Object, required: true } });
const { env, subscriptions } = props.pilotage;

const data = computed(() => subscriptions.data.value);
const bars = computed(() =>
  (data.value?.activeHistory ?? []).map((m) => ({ label: monthShort(m.month), value: m.activeCount, display: String(m.activeCount) }))
);
const subtitle = computed(() => {
  const last = data.value?.activeHistory?.at(-1);
  return `LoveList · ${last ? monthLabel(last.month) : ""}`;
});
// Taux de départ du mois : résiliés / (actifs + résiliés).
const churn = computed(() => {
  const d = data.value;
  const base = d ? d.activeCount + d.canceledThisMonth : 0;
  return base > 0 ? ((d.canceledThisMonth / base) * 100).toFixed(1).replace(".", ",") : "0";
});
const growth = computed(() => (data.value ? data.value.newThisMonth - data.value.canceledThisMonth : 0));
const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");
const intervalLabel = (i) => (i === "year" ? "an" : "mois");
</script>

<template>
  <PageHeader title="Abonnements premium" :subtitle="subtitle" :env="env" @update:env="env = $event" />

  <p v-if="subscriptions.loading.value" class="muted">Chargement…</p>
  <div v-else-if="subscriptions.error.value" class="error-box">
    Impossible de charger les abonnements : {{ subscriptions.error.value }}
    <br /><span class="muted">La clé Stripe restreinte doit avoir le droit « Subscriptions : lecture ».</span>
  </div>

  <template v-else-if="data">
    <section class="kpi-row">
      <KpiCard hero label="Revenu mensuel récurrent" :value="moneyRound(data.monthlyRecurringRevenue)" :sub="`${signed(growth)} abonnés ce mois`" />
      <KpiCard label="Abonnés actifs" :value="String(data.activeCount)" sub="LoveList" />
      <KpiCard label="Nouveaux" :value="signed(data.newThisMonth)" sub="ce mois" />
      <KpiCard label="Résiliés" :value="signed(-data.canceledThisMonth)" :sub="`Taux de départ ${churn} %`" />
    </section>

    <div class="panel-row">
      <section class="panel">
        <h2>Abonnés actifs, 6 mois</h2>
        <BarChart :bars="bars" aria-label="Abonnés premium actifs sur les 6 derniers mois" />
      </section>

      <section class="panel">
        <h2>Par offre</h2>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Offre</th><th>Abonnés</th><th>Revenu mensuel</th><th>Nouveaux</th><th>Résiliés</th></tr></thead>
            <tbody>
              <tr v-if="!data.plans.length" class="muted-row">
                <td colspan="5">Aucun abonné LoveList pour l'instant.</td>
              </tr>
              <tr v-for="plan in data.plans" :key="plan.plan">
                <td><b>{{ plan.plan }}</b> · {{ money(plan.unitAmount) }}/{{ intervalLabel(plan.interval) }}</td>
                <td>{{ plan.activeCount }}</td>
                <td>{{ money(plan.monthlyRevenue) }}</td>
                <td>{{ signed(plan.newThisMonth) }}</td>
                <td>{{ signed(-plan.canceledThisMonth) }}</td>
              </tr>
              <tr class="muted-row">
                <td><b>Gaia Premium</b></td>
                <td colspan="4">Pas encore de facturation Stripe côté Gaia : aucune donnée à afficher.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <section class="panel">
      <h2>Derniers mouvements</h2>
      <div class="table-scroll">
        <table v-if="data.movements.length" class="data-table">
          <thead><tr><th>Date</th><th>Application</th><th>Offre</th><th>Mouvement</th></tr></thead>
          <tbody>
            <tr v-for="(m, i) in data.movements" :key="i">
              <td>{{ formatDateTime(m.at) }}</td>
              <td>LoveList</td>
              <td>{{ m.plan }}</td>
              <td><span class="badge" :class="m.type === 'new' ? 'ok' : 'ko'">{{ m.type === "new" ? "Nouveau" : "Résilié" }}</span></td>
            </tr>
          </tbody>
        </table>
        <p v-else class="muted">Aucun mouvement pour l'instant.</p>
      </div>
    </section>
  </template>
</template>
