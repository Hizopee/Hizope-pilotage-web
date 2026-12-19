import { computed, ref, watch } from "vue";
import { getStripeMonthlyApi, getStripeSubscriptionsApi, getCmicrolocksStripeSummaryApi } from "@/services/stripe.api";
import { getCmicrolocksReconciliationApi } from "@/services/reconciliation.api";

const errorMessage = (e) => e.response?.data?.detail || e.message || "Erreur inconnue.";

// Chaque source se charge indépendamment : une clé Stripe sans le droit "Subscriptions"
// ne doit pas masquer le chiffre d'affaires.
const source = (loader) => {
  const data = ref(null);
  const error = ref("");
  const loading = ref(true);
  const load = async () => {
    loading.value = true;
    error.value = "";
    try {
      data.value = await loader();
    } catch (e) {
      data.value = null;
      error.value = errorMessage(e);
    } finally {
      loading.value = false;
    }
  };
  return { data, error, loading, load };
};

export const usePilotage = () => {
  const env = ref("live");
  const period = ref("month");

  const lovelistMonthly = source(() => getStripeMonthlyApi("lovelist", env.value));
  const cmicrolocksMonthly = source(() => getStripeMonthlyApi("cmicrolocks", env.value));
  const subscriptions = source(() => getStripeSubscriptionsApi("lovelist", env.value));
  const cmicrolocksSummary = source(() => getCmicrolocksStripeSummaryApi(env.value));
  const reconciliation = source(() => getCmicrolocksReconciliationApi());

  const sources = [lovelistMonthly, cmicrolocksMonthly, subscriptions, cmicrolocksSummary, reconciliation];
  const loadAll = () => Promise.all(sources.map((s) => s.load()));
  watch(env, loadAll);

  const lastUpdate = computed(() =>
    [lovelistMonthly, cmicrolocksMonthly].map((s) => s.data.value?.updatedAt).filter(Boolean).sort().at(-1) || null
  );

  return { env, period, lovelistMonthly, cmicrolocksMonthly, subscriptions, cmicrolocksSummary, reconciliation, loadAll, lastUpdate };
};
