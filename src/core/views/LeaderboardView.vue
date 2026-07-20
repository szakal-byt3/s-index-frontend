<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  ChevronRight,
  Construction,
  Database,
  Sparkles,
  TrendingUp,
  Trophy,
  UsersRound,
} from '@lucide/vue';

import ResearcherLeaderboardList from '@/core/components/ResearcherLeaderboardList.vue';
import {
  featuredDatasets,
  hiddenStewards,
  LEADERBOARD_DOMAINS,
  researcherLeaderboardSnapshot,
  type LeaderboardDomain,
} from '@/core/data/leaderboards';
import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
import { displayDoi } from '@/core/utils/openalexIds';

type TabId = 'researchers' | 'datasets' | 'stewards' | 'risingSci' | 'risingDs';

const route = useRoute();
const router = useRouter();
const tabIds: TabId[] = ['researchers', 'datasets', 'stewards', 'risingSci', 'risingDs'];

function normalizeTab(value: unknown): TabId {
  return typeof value === 'string' && tabIds.includes(value as TabId)
    ? (value as TabId)
    : 'researchers';
}

const tab = ref<TabId>(normalizeTab(route.query.tab));
const domain = ref<LeaderboardDomain>('All Domains');

const tabs = [
  { id: 'researchers' as const, label: 'Top Researchers', icon: UsersRound, accent: 'amber' },
  { id: 'datasets' as const, label: 'Top Datasets', icon: Database, accent: 'emerald' },
  { id: 'stewards' as const, label: 'Hidden Stewards', icon: Sparkles, accent: 'amber' },
  { id: 'risingSci' as const, label: 'Rising Scientists', icon: TrendingUp, accent: 'amber' },
  { id: 'risingDs' as const, label: 'Rising Datasets', icon: TrendingUp, accent: 'emerald' },
];

const activeResearchers = computed(() => {
  if (tab.value === 'researchers') return researcherLeaderboardSnapshot.buckets[domain.value];
  if (tab.value === 'stewards') return hiddenStewards;
  return [];
});

const filteredFeaturedDatasets = computed(() => {
  if (domain.value === 'All Domains') return featuredDatasets;
  return featuredDatasets.filter((dataset) => dataset.domain === domain.value);
});

const showDomainFilter = computed(() => {
  if (tab.value === 'researchers') return true;
  if (tab.value === 'datasets') return true;
  return false;
});

const constructionCopy = computed(() =>
  tab.value === 'risingDs'
    ? {
        title: 'The Rising Datasets ranking is under construction',
        description:
          'This ranking requires historical snapshots before changes in dataset use can be measured responsibly.',
      }
    : {
        title: 'The Rising Scientists ranking is under construction',
        description:
          'This ranking requires historical snapshots before changes in researcher impact can be measured responsibly.',
      },
);

function activeTabClass(id: TabId, accent: string) {
  if (tab.value !== id) return 'text-gray-400 hover:bg-gray-50 hover:text-gray-600';
  return accent === 'emerald'
    ? 'bg-emerald-50 text-emerald-700 shadow-sm'
    : 'bg-amber-50 text-amber-700 shadow-sm';
}

async function selectTab(id: TabId) {
  tab.value = id;
  domain.value = 'All Domains';

  const query = { ...route.query };
  if (id === 'researchers') delete query.tab;
  else query.tab = id;
  await router.replace({ query });
}

watch(
  () => route.query.tab,
  (value) => {
    const nextTab = normalizeTab(value);
    if (nextTab !== tab.value) {
      tab.value = nextTab;
      domain.value = 'All Domains';
    }
  },
);
</script>

<template>
  <SearchPageLayout>
    <header class="mb-6 text-center sm:mb-8">
      <div
        class="mb-3 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600"
      >
        <Trophy class="h-3.5 w-3.5" aria-hidden="true" />
        Static demo leaderboards
      </div>
      <h1 class="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">Leaderboards</h1>
      <!--
        13,941 is correct and is NOT the snapshot's sourceRowCount (13,716) — do not "fix" it.
        The pilot study covered 13,941 researchers; cleaning later excluded 225 of them, leaving
        the 13,716 rows the rankings are generated from. Both the researchers and the stewards
        below came out of the original pilot, so the pilot's size is the honest number to cite here.
        See top_researcher_audit.md in the repo root for the exclusion list.
      -->
      <p
        v-if="tab === 'researchers'"
        class="mx-auto mt-2 max-w-xl text-[13px] leading-relaxed text-gray-500"
      >
        Below is a curated selection of top researchers found in a 13,941-researcher pilot study.
      </p>
      <p
        v-else-if="tab === 'stewards'"
        class="mx-auto mt-2 max-w-xl text-[13px] leading-relaxed text-gray-500"
      >
        Below is a curated selection of “hidden stewards” found in a 13,941-researcher pilot study.
      </p>
    </header>

    <div
      class="-mx-4 mb-6 flex snap-x snap-mandatory flex-nowrap justify-start gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-28px),transparent)] sm:mx-0 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:pb-0 sm:[mask-image:none]"
      role="tablist"
      aria-label="Leaderboard categories"
    >
      <button
        v-for="item in tabs"
        :key="item.id"
        type="button"
        role="tab"
        :aria-selected="tab === item.id"
        class="flex min-h-11 shrink-0 snap-start items-center gap-1.5 rounded-lg px-4 py-2 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
        :class="activeTabClass(item.id, item.accent)"
        @click="selectTab(item.id)"
      >
        <component :is="item.icon" class="h-3.5 w-3.5" aria-hidden="true" />
        {{ item.label }}
      </button>
    </div>

    <div v-if="showDomainFilter" class="mb-5 flex justify-center">
      <label class="sr-only" for="leaderboard-domain">Research domain</label>
      <select
        id="leaderboard-domain"
        v-model="domain"
        class="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[12px] font-medium text-gray-600 focus:border-amber-400 focus:outline-none"
      >
        <option v-for="item in LEADERBOARD_DOMAINS" :key="item" :value="item">{{ item }}</option>
      </select>
    </div>

    <ResearcherLeaderboardList
      v-if="tab === 'researchers' || tab === 'stewards'"
      :entries="activeResearchers"
      :ranked="tab !== 'stewards'"
    />

    <template v-else-if="tab === 'datasets'">
      <section class="relative isolate border-y border-gray-200/80 py-14 text-center">
        <div class="bg-grid-fade-center absolute inset-0 -z-10" aria-hidden="true" />
        <div
          class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"
        >
          <Construction class="h-7 w-7" aria-hidden="true" />
        </div>
        <p class="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-600">
          Under construction
        </p>
        <h2 class="mt-2 text-xl font-bold text-gray-900">
          The Top Datasets ranking is being built
        </h2>
        <p class="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-gray-500">
          A verified dataset ranking is not available yet. In the meantime, explore a curated
          cross-field set of datasets and research databases.
        </p>
      </section>

      <section class="mt-10">
        <p class="mb-4 text-center text-[10px] text-gray-400">Curated examples, not ranked</p>

        <div
          class="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200/80 bg-white"
        >
          <RouterLink
            v-for="dataset in filteredFeaturedDatasets"
            :key="dataset.openalexId"
            :to="{ name: 'dataset-detail', params: { id: dataset.openalexId } }"
            class="group flex items-start gap-4 px-5 py-4 transition-colors hover:bg-emerald-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400"
          >
            <Database
              class="mt-0.5 h-8 w-8 shrink-0 rounded-lg bg-emerald-50 p-2 text-emerald-600"
              aria-hidden="true"
            />
            <span class="min-w-0 flex-1">
              <span class="block text-[13px] font-semibold text-gray-900">{{ dataset.title }}</span>
              <span
                v-if="dataset.summary"
                class="mt-1 block text-[11px] leading-relaxed text-gray-500"
                >{{ dataset.summary }}</span
              >
              <span class="mt-1.5 block text-[10px] text-gray-400">
                {{ dataset.domain }}<span v-if="dataset.doi"> · {{ displayDoi(dataset.doi) }}</span>
              </span>
            </span>
            <span class="shrink-0 text-right">
              <span class="block text-[9px] font-bold uppercase tracking-[0.1em] text-gray-400"
                >S-index</span
              >
              <span class="mt-0.5 block text-[16px] font-extrabold tabular-nums text-emerald-600">
                {{ dataset.sIndex.toLocaleString() }}
              </span>
            </span>
            <ChevronRight
              class="mt-2 h-4 w-4 shrink-0 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-500"
              aria-hidden="true"
            />
          </RouterLink>
        </div>
        <p class="mt-3 text-[10px] leading-relaxed text-gray-400">
          Selected for recognizability and variety across fields, formats, and research uses.
        </p>
      </section>
    </template>

    <section v-else class="relative isolate border-y border-gray-200/80 py-16 text-center">
      <div class="bg-grid-fade-center absolute inset-0 -z-10" aria-hidden="true" />
      <div
        class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"
      >
        <Construction class="h-7 w-7" aria-hidden="true" />
      </div>
      <p class="mt-5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600">
        Under construction
      </p>
      <h2 class="mt-2 text-xl font-bold text-gray-900">{{ constructionCopy.title }}</h2>
      <p class="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-gray-500">
        {{ constructionCopy.description }}
      </p>
    </section>
  </SearchPageLayout>
</template>
