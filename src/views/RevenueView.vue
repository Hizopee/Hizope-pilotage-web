<script setup>
import { computed } from "vue";
import PageHeader from "@/components/PageHeader.vue";
import PeriodSwitch from "@/components/PeriodSwitch.vue";
import KpiCard from "@/components/KpiCard.vue";
import BarChart from "@/components/BarChart.vue";
import { moneyRound as money } from "@/utils/format.utils";
import { aggregatePeriod, comparisonLabel, compactAmount, deltaPercent, formatDelta, monthLabel, monthShort } from "@/utils/periods.utils";

const props = defineProps({ pilotage: { type: Object, required: true } });
const { env, period, lovelistMonthly, cmicrolocksMonthly, subscriptions } = props.pilotage;

const loading = computed(() => lovelistMonthly.loading.value || cmicrolocksMonthly.loading.value);
const errors = computed(() =>
  [
    lovelistMonthly.error.value && `Abonnements : ${lovelistMonthly.error.value}`,
    cmicrolocksMonthly.error.value && `CMicrolocks : ${cmicrolocksMonthly.error.value}`,
  ].filter(Boolean)
);
const ready = computed(() => lovelistMonthly.data.value || cmicrolocksMonthly.data.value);

// Les deux séries mensuelles ont les mêmes mois ; si une source manque, elle compte pour 0.
const combined = computed(() => {
  const subs = lovelistMonthly.data.value?.months ?? [];
  const cmi = cmicrolocksMonthly.data.value?.months ?? [];
  const base = subs.length >= cmi.length ? subs : cmi;
  const find = (list, month) => list.find((m) => m.month === month);
  return base.map((m) => {
    const s = find(subs, m.month);
    const c = find(cmi, m.month);
    return {
      month: m.month,
      gross: (s?.grossAmount ?? 0) + (c?.grossAmount ?? 0),
      net: (s ? s.grossAmount - s.stripeFeeAmount : 0) + (c?.netMargin ?? 0),
    };
  });
});

const subsAgg = computed(() => aggregatePeriod(lovelistMonthly.data.value?.months ?? [], period.value));
const cmiAgg = computed(() => aggregatePeriod(cmicrolocksMonthly.data.value?.months ?? [], period.value));

const gross = computed(() => subsAgg.value.grossAmount + cmiAgg.value.grossAmount);
const stripeFee = computed(() => subsAgg.value.stripeFeeAmount + cmiAgg.value.stripeFeeAmount);
const subsNet = computed(() => subsAgg.value.grossAmount - subsAgg.value.stripeFeeAmount);
const net = computed(() => subsNet.value + cmiAgg.value.netMargin);
const previousGross = computed(() =>
  subsAgg.value.previous && cmiAgg.value.previous ? subsAgg.value.previous.grossAmount + cmiAgg.value.previous.grossAmount : null
);
const delta = computed(() => formatDelta(deltaPercent(gross.value, previousGross.value)));
const comparison = computed(() => comparisonLabel(period.value, lovelistMonthly.data.value?.months ?? cmicrolocksMonthly.data.value?.months ?? []));
const feeShare = computed(() => (gross.value > 0 ? ((stripeFee.value / gross.value) * 100).toFixed(1).replace(".", ",") : "0"));

const monthKeys = computed(() => combined.value.map((m) => m.month));
const subtitle = computed(() => `Argent encaissé via Stripe · ${monthKeys.value.length ? monthLabel(monthKeys.value.at(-1)) : ""}`);
const bars = computed(() =>
  combined.value.slice(-6).map((m) => ({ label: monthShort(m.month), value: m.gross, display: compactAmount(m.gross) }))
);
</script>

<template>
  <PageHeader title="Chiffre d'affaires" :subtitle="subtitle" :env="env" @update:env="env = $event">
    <PeriodSwitch v-model="period" />
  </PageHeader>

  <p v-if="loading" class="muted">Chargement…</p>
  <div v-for="message in errors" :key="message" class="error-box">Impossible de charger : {{ message }}</div>

  <template v-if="!loading && ready">
    <section class="kpi-row">
      <KpiCard hero label="Chiffre d'affaires" :value="money(gross)" :sub="[delta, delta && comparison].filter(Boolean).join(' ') || 'Pas de période de comparaison'" />
      <KpiCard
        label="Revenu mensuel premium"
        :value="subscriptions.data.value ? money(subscriptions.data.value.monthlyRecurringRevenue) : '—'"
        :sub="subscriptions.data.value ? `${subscriptions.data.value.activeCount} abonnés actifs` : 'Abonnés indisponibles'"
      />
      <KpiCard label="Frais Stripe" :value="money(stripeFee)" :sub="`${feeShare} % du total`" />
      <KpiCard label="Net pour Hizope" :value="money(net)" sub="Après frais Stripe" />
    </section>

    <div class="panel-row">
      <section class="panel">
        <h2>6 derniers mois</h2>
        <BarChart :bars="bars" aria-label="Chiffre d'affaires des 6 derniers mois" />
      </section>

      <section class="panel">
        <h2>Par source</h2>
        <div class="table-scroll">
          <table class="data-table">
            <thead><tr><th>Source</th><th>Encaissé</th><th>Frais Stripe</th><th>Net Hizope</th></tr></thead>
            <tbody>
              <tr>
                <td><b>Abonnements premium</b></td>
                <td>{{ money(subsAgg.grossAmount) }}</td>
                <td>{{ money(subsAgg.stripeFeeAmount) }}</td>
                <td><b>{{ money(subsNet) }}</b></td>
              </tr>
              <tr>
                <td><b>CMicrolocks</b></td>
                <td>{{ money(cmiAgg.grossAmount) }}</td>
                <td>{{ money(cmiAgg.stripeFeeAmount) }}</td>
                <td><b>{{ money(cmiAgg.netMargin) }}</b></td>
              </tr>
              <tr class="total-row">
                <td>Total</td>
                <td>{{ money(gross) }}</td>
                <td>{{ money(stripeFee) }}</td>
                <td><b>{{ money(net) }}</b></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </template>
</template>
