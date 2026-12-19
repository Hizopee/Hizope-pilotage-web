<script setup>
import { computed } from "vue";
import PageHeader from "@/components/PageHeader.vue";
import PeriodSwitch from "@/components/PeriodSwitch.vue";
import KpiCard from "@/components/KpiCard.vue";
import { moneyRound as money, formatDateTime } from "@/utils/format.utils";
import { aggregatePeriod } from "@/utils/periods.utils";

const props = defineProps({ pilotage: { type: Object, required: true } });
const { env, period, cmicrolocksMonthly, cmicrolocksSummary, reconciliation } = props.pilotage;

const agg = computed(() => aggregatePeriod(cmicrolocksMonthly.data.value?.months ?? [], period.value));
const feePercent = computed(() => cmicrolocksMonthly.data.value?.serviceFeePercent ?? 10);
const subtitle = computed(() => {
  const last = cmicrolocksSummary.data.value?.syncLog?.at(-1);
  return last ? `Dernière synchro : ${formatDateTime(last.timestamp)}` : "Acomptes encaissés via Stripe";
});

const unconnected = computed(() => reconciliation.data.value?.unconnectedDeposits?.length ?? 0);
const alerts = computed(() => {
  const list = [];
  if (unconnected.value > 0)
    list.push({ severity: "warning", title: `${unconnected.value} acompte${unconnected.value > 1 ? "s" : ""} non passé${unconnected.value > 1 ? "s" : ""} par Connect`, detail: "À vérifier avant de clôturer le mois" });
  for (const a of cmicrolocksSummary.data.value?.alerts ?? []) list.push({ severity: a.severity, title: a.message, detail: "" });
  return list;
});
</script>

<template>
  <PageHeader title="CMicrolocks" :subtitle="subtitle" :env="env" @update:env="env = $event">
    <PeriodSwitch v-model="period" />
  </PageHeader>

  <p v-if="cmicrolocksMonthly.loading.value" class="muted">Chargement…</p>
  <div v-else-if="cmicrolocksMonthly.error.value" class="error-box">
    Impossible de charger les données Stripe : {{ cmicrolocksMonthly.error.value }}
  </div>

  <template v-else-if="cmicrolocksMonthly.data.value">
    <section class="kpi-row">
      <KpiCard label="Acomptes encaissés" :value="money(agg.grossAmount)" :sub="`${agg.chargesCount} paiement${agg.chargesCount > 1 ? 's' : ''}`" />
      <KpiCard label="Frais de service" :value="money(agg.serviceFeeAmount)" :sub="`${feePercent} % du total`" />
      <KpiCard label="Frais Stripe" :value="money(agg.stripeFeeAmount)" sub="Absorbés par Hizope" />
      <KpiCard label="Marge nette" :value="money(agg.netMargin)" sub="Service − Stripe" />
    </section>

    <div v-for="(alert, i) in alerts" :key="i" class="alert" :class="'alert-' + alert.severity">
      <strong>{{ alert.title }}</strong>
      <span v-if="alert.detail">{{ alert.detail }}</span>
    </div>
    <p v-if="reconciliation.error.value" class="muted">Acomptes hors Connect indisponibles : {{ reconciliation.error.value }}</p>
    <p v-if="!alerts.length && !reconciliation.error.value" class="muted ok-line">Aucune alerte — tout est calme.</p>
  </template>
</template>
