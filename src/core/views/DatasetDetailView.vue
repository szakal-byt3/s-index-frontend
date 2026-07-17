<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Calendar, Database, ExternalLink, FileText, Share2, Tag, UsersRound } from '@lucide/vue';

import {
  formatApiError,
  getDatasetDetail,
  isOpenAlexRateLimitError,
  type DatasetDetail,
} from '@/core/api/openalex';
import ApiRateLimitNotice from '@/core/components/ApiRateLimitNotice.vue';
import { featuredDatasets, type FeaturedDataset } from '@/core/data/leaderboards';
import {
  loadStaticDatasetSnapshot,
  type StaticDatasetSnapshot,
} from '@/core/data/staticDatasetSnapshots';
import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
import { compactNumber, displayDoi, doiHref } from '@/core/utils/openalexIds';
import PublicationTypeFilter from '@/core/components/PublicationTypeFilter.vue';

const LIST_PAGE_SIZE = 100;

const route = useRoute();
const datasetId = computed(() => String(route.params.id || ''));
const staticFeaturedDataset = computed(() =>
  featuredDatasets.find(
    (featured) => featured.openalexId === datasetId.value && featured.staticSnapshot,
  ),
);

function snapshotToDataset(
  featured: FeaturedDataset,
  snapshot: StaticDatasetSnapshot,
): DatasetDetail {
  return {
    id: featured.openalexId,
    title: featured.title,
    type: 'dataset',
    doi: featured.doi,
    publication_year: snapshot.publicationYear ?? undefined,
    cited_by_count: snapshot.citedByCount ?? undefined,
    s_index: featured.sIndex,
    enabled_researchers: snapshot.researchers,
    domain: featured.domain,
  };
}

const loading = ref(true);
const error = ref('');
const rateLimited = ref(false);
const calculationIsSlow = ref(false);
const dataset = ref<DatasetDetail | null>(null);
const loadedStaticSnapshot = ref<StaticDatasetSnapshot | null>(null);
const selectedPublicationTypes = ref<string[]>([]);
const visibleCount = ref(LIST_PAGE_SIZE);

const isStaticSnapshot = computed(() => Boolean(staticFeaturedDataset.value));
const datasetDoiHref = computed(() => doiHref(dataset.value?.doi));

let slowCalculationTimer: ReturnType<typeof setTimeout> | null = null;

function clearSlowCalculationTimer() {
  if (slowCalculationTimer) clearTimeout(slowCalculationTimer);
  slowCalculationTimer = null;
}

async function loadDataset() {
  error.value = '';
  rateLimited.value = false;
  calculationIsSlow.value = false;
  clearSlowCalculationTimer();
  dataset.value = null;
  loadedStaticSnapshot.value = null;
  selectedPublicationTypes.value = [];
  visibleCount.value = LIST_PAGE_SIZE;
  loading.value = true;

  const featured = staticFeaturedDataset.value;
  if (featured) {
    try {
      const snapshot = await loadStaticDatasetSnapshot(featured.openalexId);
      loadedStaticSnapshot.value = snapshot;
      dataset.value = snapshotToDataset(featured, snapshot);
    } catch {
      error.value = 'This precomputed dataset snapshot could not be loaded.';
    } finally {
      loading.value = false;
    }
    return;
  }

  slowCalculationTimer = setTimeout(() => {
    calculationIsSlow.value = true;
  }, 2000);

  try {
    dataset.value = await getDatasetDetail(datasetId.value);
  } catch (err) {
    rateLimited.value = isOpenAlexRateLimitError(err);
    error.value = formatApiError(err, 'Dataset not found');
  } finally {
    clearSlowCalculationTimer();
    loading.value = false;
  }
}

const availablePublicationTypes = computed(() => {
  const types =
    dataset.value?.enabled_researchers.flatMap(
      (researcher) => researcher.source_works?.map((work) => work.type).filter(Boolean) ?? [],
    ) ?? [];

  return [...new Set(types)].sort() as string[];
});

const filteredEnabledResearchers = computed(() => {
  const researchers = dataset.value?.enabled_researchers ?? [];

  if (!selectedPublicationTypes.value.length) return [];

  return researchers.flatMap((researcher) => {
    const matchingSourceWorks = (researcher.source_works || []).filter(
      (work) => work.type && selectedPublicationTypes.value.includes(work.type),
    );

    return matchingSourceWorks.length ? [{ ...researcher, source_works: matchingSourceWorks }] : [];
  });
});

const filteredScore = computed(() => filteredEnabledResearchers.value.length);
const visibleEnabledResearchers = computed(() =>
  filteredEnabledResearchers.value.slice(0, visibleCount.value),
);
const displayedResearchers = computed(() =>
  isStaticSnapshot.value
    ? (dataset.value?.enabled_researchers ?? [])
    : visibleEnabledResearchers.value,
);
const unfilteredScore = computed(() => dataset.value?.s_index ?? 0);
const displayedScore = computed(() =>
  isStaticSnapshot.value ? unfilteredScore.value : filteredScore.value,
);

const publicationTypeFilterActive = computed(() => {
  const availableTypes = availablePublicationTypes.value;
  if (!availableTypes.length) return false;
  return (
    selectedPublicationTypes.value.length !== availableTypes.length ||
    availableTypes.some((type) => !selectedPublicationTypes.value.includes(type))
  );
});

function togglePublicationType(type: string) {
  selectedPublicationTypes.value = selectedPublicationTypes.value.includes(type)
    ? selectedPublicationTypes.value.filter((item) => item !== type)
    : [...selectedPublicationTypes.value, type];
}

function selectAllPublicationTypes() {
  selectedPublicationTypes.value = [...availablePublicationTypes.value];
}

function clearPublicationTypes() {
  selectedPublicationTypes.value = [];
}

function sourceWorkLabel(sourceWorks?: { title?: string | null; id?: string }[]) {
  const first = sourceWorks?.[0];
  return first?.title || first?.id || 'No citing work title listed';
}

onMounted(loadDataset);
onBeforeUnmount(clearSlowCalculationTimer);
watch(() => route.fullPath, loadDataset);
watch(
  availablePublicationTypes,
  (types, previousTypes) => {
    const previousAvailable = new Set(previousTypes ?? []);
    const previousSelected = new Set(selectedPublicationTypes.value);

    const stillAvailableSelected = types.filter((type) => previousSelected.has(type));
    const newlyAvailableTypes = types.filter((type) => !previousAvailable.has(type));

    selectedPublicationTypes.value = [...stillAvailableSelected, ...newlyAvailableTypes];
  },
  { immediate: true },
);
</script>

<template>
  <SearchPageLayout :search-query="datasetId" accent="emerald">
    <div
      v-if="loading"
      class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm"
    >
      <div
        class="mx-auto h-8 w-8 border-2 border-emerald-200 border-t-emerald-500 rounded-full animate-spin"
      />
      <p class="mt-4 text-[13px] text-gray-500">
        {{ isStaticSnapshot ? 'Loading dataset snapshot...' : 'Loading dataset from OpenAlex...' }}
      </p>
      <div v-if="calculationIsSlow" class="mt-3 text-[12px] leading-relaxed text-gray-400">
        <p>Large S-index calculations may take a while.</p>
        <p>We’re working to make them faster.</p>
      </div>
    </div>

    <ApiRateLimitNotice v-else-if="rateLimited" />

    <div
      v-else-if="error"
      class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm"
    >
      <Database class="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
      <h1 class="mt-4 text-lg font-bold text-gray-900">No results found</h1>
      <p class="mt-2 text-[13px] text-gray-500">{{ error }}</p>
    </div>

    <template v-else-if="dataset">
      <section
        class="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-8 mb-6 shadow-sm shadow-gray-100/50 dataset-glow"
      >
        <div class="flex flex-col sm:flex-row justify-between items-start gap-4 sm:gap-6">
          <div class="space-y-2 flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span
                class="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full"
                >Dataset</span
              >
              <span
                v-if="isStaticSnapshot"
                class="text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full"
                >Demo snapshot</span
              >
              <!--<span v-if="dataset.type" class="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">{{ dataset.type }}</span>-->
            </div>

            <h1 class="text-xl font-extrabold text-gray-900 tracking-tight sm:text-2xl">
              {{ dataset.title || dataset.id }}
            </h1>

            <p
              v-if="staticFeaturedDataset?.summary"
              class="max-w-2xl text-[13px] leading-relaxed text-gray-500"
            >
              {{ staticFeaturedDataset.summary }}
            </p>

            <div class="flex flex-wrap items-center gap-4 text-[13px] text-gray-500">
              <span v-if="dataset.publication_year" class="flex items-center gap-1.5"
                ><Calendar class="w-3.5 h-3.5" /> {{ dataset.publication_year }}</span
              >
              <span v-if="dataset.field || dataset.domain" class="flex items-center gap-1.5"
                ><Tag class="w-3.5 h-3.5" /> {{ dataset.field || dataset.domain }}</span
              >
              <span
                v-if="dataset.cited_by_count !== null && dataset.cited_by_count !== undefined"
                class="flex items-center gap-1.5"
                ><FileText class="w-3.5 h-3.5" /> {{ compactNumber(dataset.cited_by_count) }} citing
                works</span
              >
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <a
                v-if="datasetDoiHref"
                :href="datasetDoiHref"
                target="_blank"
                rel="noopener"
                class="break-all text-[12px] text-gray-400 font-mono hover:text-emerald-600 underline-offset-2 hover:underline"
              >
                {{ displayDoi(dataset.doi) }}
              </a>
              <span v-else class="break-all text-[12px] text-gray-400 font-mono">{{
                displayDoi(dataset.doi)
              }}</span>

              <a
                v-if="dataset.landing_page_url"
                :href="dataset.landing_page_url"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1 text-[12px] text-gray-400 hover:text-emerald-600 underline-offset-2 hover:underline"
              >
                Dataset source <ExternalLink class="w-3 h-3" />
              </a>
            </div>

            <div v-if="dataset.authors?.length" class="pt-2 text-[12px] text-gray-500">
              Created by
              <span
                v-for="(author, index) in dataset.authors"
                :key="author.openalex_id ?? `${author.display_name ?? 'unknown-author'}-${index}`"
              >
                <span v-if="(index as number) > 0">, </span>
                <RouterLink
                  v-if="author.openalex_id"
                  :to="{ name: 'author-openalex', params: { id: author.openalex_id } }"
                  class="font-semibold text-amber-600 hover:underline underline-offset-2"
                >
                  {{ author.display_name || author.openalex_id }}
                </RouterLink>
                <span v-else class="font-semibold text-gray-600">{{ author.display_name }}</span>
              </span>
            </div>
          </div>

          <div class="flex w-full items-stretch gap-3 sm:w-auto sm:items-start">
            <div class="flex min-w-0 flex-1 flex-col items-center gap-2 sm:flex-none">
              <div
                class="badge-gradient-green w-full rounded-2xl px-7 py-5 text-center shadow-lg shadow-emerald-500/20 sm:w-auto"
              >
                <div class="text-[11px] font-semibold uppercase tracking-[0.2em] text-white mb-1.5">
                  Dataset S-index
                </div>
                <div class="text-[42px] font-extrabold text-white tracking-tight leading-none">
                  {{ compactNumber(displayedScore) }}
                </div>
                <div class="mt-2 text-[11px] font-medium text-white/90">qualifying researchers</div>
              </div>
              <div
                v-if="publicationTypeFilterActive"
                class="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-center text-[10px] font-semibold text-emerald-700"
              >
                Unfiltered dataset users: {{ compactNumber(unfilteredScore) }}
              </div>
            </div>
            <div class="flex w-18 shrink-0 self-center">
              <div
                class="flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-gray-200 px-2 py-2"
                title="Badge export can be wired later"
              >
                <Share2 class="w-3.5 h-3.5 text-gray-400" />
                <span class="text-center text-[10px] font-medium leading-none text-gray-500"
                  >Badge</span
                >
                <span class="text-center text-[10px] leading-none text-gray-400">coming soon</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        class="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-sm shadow-gray-100/30"
      >
        <div class="border-b border-gray-100 bg-emerald-50/20 px-4 py-3.5 sm:px-5">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">
              Researchers Counted for This Dataset
            </h2>
            <span v-if="isStaticSnapshot" class="text-[10px] text-emerald-600 font-medium">
              {{ compactNumber(displayedResearchers.length) }} of
              {{ compactNumber(unfilteredScore) }} shown
            </span>
            <span v-else class="text-[10px] text-emerald-600 font-medium">
              {{ compactNumber(filteredScore) }} unique
            </span>
          </div>
          <p v-if="isStaticSnapshot" class="mt-1.5 text-[10px] leading-relaxed text-gray-400">
            Static preview drawn from the 100 most-cited qualifying works that cite this dataset.
          </p>
          <PublicationTypeFilter
            v-else
            accent="emerald"
            :types="availablePublicationTypes"
            :selected-types="selectedPublicationTypes"
            @toggle="togglePublicationType"
            @select-all="selectAllPublicationTypes"
            @clear="clearPublicationTypes"
          />
        </div>

        <div v-if="displayedResearchers.length" class="divide-y divide-gray-100/70">
          <div
            v-for="(researcher, index) in displayedResearchers"
            :key="researcher.openalex_id"
            class="px-4 py-4 hover:bg-emerald-50/20 sm:px-5"
          >
            <div class="flex items-start gap-3">
              <div
                class="w-6 h-6 rounded bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5"
              >
                <span class="text-[10px] font-bold text-emerald-600">{{
                  (index as number) + 1
                }}</span>
              </div>

              <div class="flex-1 min-w-0">
                <RouterLink
                  :to="{ name: 'author-openalex', params: { id: researcher.openalex_id } }"
                  class="text-[13px] font-semibold text-gray-900 hover:text-emerald-600 hover:underline underline-offset-2"
                >
                  {{
                    researcher.display_name || researcher.raw_author_name || researcher.openalex_id
                  }}
                </RouterLink>
                <div class="mt-1 flex items-center gap-1.5 text-[12px] text-gray-500">
                  <FileText class="w-3.5 h-3.5" />
                  <span class="truncate">{{ sourceWorkLabel(researcher.source_works) }}</span>
                  <span
                    v-if="researcher.source_works && researcher.source_works.length > 1"
                    class="text-gray-400 shrink-0"
                  >
                    +{{ researcher.source_works.length - 1 }} more
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            v-if="
              !isStaticSnapshot &&
              filteredEnabledResearchers.length > visibleEnabledResearchers.length
            "
            class="flex flex-col items-center gap-1.5 px-4 py-5 text-center sm:px-5"
          >
            <span class="text-[10px] font-medium text-gray-400">
              Showing {{ compactNumber(visibleEnabledResearchers.length) }} of
              {{ compactNumber(filteredScore) }}
            </span>
            <div class="flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                class="min-h-11 text-[13px] font-medium text-emerald-600 hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg px-2"
                @click="visibleCount += LIST_PAGE_SIZE"
              >
                Show {{ LIST_PAGE_SIZE }} more
              </button>
              <button
                type="button"
                class="min-h-11 text-[13px] font-medium text-gray-500 hover:text-gray-700 hover:underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg px-2"
                @click="visibleCount = filteredEnabledResearchers.length"
              >
                Show all {{ compactNumber(filteredScore) }}
              </button>
            </div>
          </div>
        </div>

        <div v-else class="py-16 text-center">
          <UsersRound class="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
          <p class="mt-4 text-[13px] text-gray-400">
            No qualifying external researchers match the current publication type selection.
          </p>
          <button
            class="mt-3 text-[13px] font-medium text-emerald-600 hover:underline"
            @click="selectAllPublicationTypes"
          >
            Select all publication types
          </button>
        </div>
      </section>

      <section v-if="isStaticSnapshot" class="border-y border-gray-200/80 py-8 text-center">
        <p class="mx-auto max-w-2xl text-[12px] leading-relaxed text-gray-500">
          This page uses a precomputed S-index snapshot. The full qualifying-researcher list is also
          not included in this demo snapshot due to API rate limit concerns. (We are working on
          fixing this!)
        </p>
      </section>

      <p class="text-center text-[10px] text-gray-400 mt-5">
        <template v-if="isStaticSnapshot">
          Snapshot calculated {{ loadedStaticSnapshot?.calculatedOn }}.
        </template>
        Data sourced from
        <a
          href="https://openalex.org"
          class="text-gray-500 hover:text-emerald-600 underline underline-offset-2"
          >OpenAlex</a
        >.
      </p>
    </template>
  </SearchPageLayout>
</template>
