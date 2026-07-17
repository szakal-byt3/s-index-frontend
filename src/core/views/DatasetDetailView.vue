<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Calendar, Database, ExternalLink, FileText, Share2, Tag } from '@lucide/vue';

import {
  ApiError,
  formatApiError,
  getDatasetDetail,
  isOpenAlexRateLimitError,
  type DatasetDetail,
} from '@/core/api/openalex';
import ApiRateLimitNotice from '@/core/components/ApiRateLimitNotice.vue';
import EnabledResearcherList from '@/core/components/EnabledResearcherList.vue';
import PublicationTypeFilter from '@/core/components/PublicationTypeFilter.vue';
import { usePublicationTypeFilter } from '@/core/composables/usePublicationTypeFilter';
import { featuredDatasets, type FeaturedDataset } from '@/core/data/leaderboards';
import {
  loadStaticDatasetSnapshot,
  type StaticDatasetSnapshot,
} from '@/core/data/staticDatasetSnapshots';
import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
import { compactNumber, displayDoi, doiHref } from '@/core/utils/openalexIds';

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
const errorNotFound = ref(false);
const rateLimited = ref(false);
const calculationIsSlow = ref(false);
const dataset = ref<DatasetDetail | null>(null);
const loadedStaticSnapshot = ref<StaticDatasetSnapshot | null>(null);

const isStaticSnapshot = computed(() => Boolean(staticFeaturedDataset.value));
const datasetDoiHref = computed(() => doiHref(dataset.value?.doi));

let slowCalculationTimer: ReturnType<typeof setTimeout> | null = null;
let loadGeneration = 0;
let loadAbortController: AbortController | null = null;

function clearSlowCalculationTimer() {
  if (slowCalculationTimer) clearTimeout(slowCalculationTimer);
  slowCalculationTimer = null;
}

async function loadDataset() {
  const generation = ++loadGeneration;
  loadAbortController?.abort();
  loadAbortController = null;

  error.value = '';
  errorNotFound.value = false;
  rateLimited.value = false;
  calculationIsSlow.value = false;
  clearSlowCalculationTimer();
  dataset.value = null;
  loadedStaticSnapshot.value = null;
  clearPublicationTypes();
  loading.value = true;

  const requestedDatasetId = datasetId.value;
  const featured = staticFeaturedDataset.value;
  if (featured) {
    try {
      const snapshot = await loadStaticDatasetSnapshot(featured.openalexId);
      if (generation !== loadGeneration) return;
      loadedStaticSnapshot.value = snapshot;
      dataset.value = snapshotToDataset(featured, snapshot);
    } catch {
      if (generation !== loadGeneration) return;
      error.value = 'This precomputed dataset snapshot could not be loaded.';
    } finally {
      if (generation === loadGeneration) loading.value = false;
    }
    return;
  }

  const controller = new AbortController();
  loadAbortController = controller;
  slowCalculationTimer = setTimeout(() => {
    if (generation === loadGeneration) calculationIsSlow.value = true;
  }, 2000);

  try {
    const data = await getDatasetDetail(requestedDatasetId, controller.signal);
    if (generation !== loadGeneration) return;
    dataset.value = data;
  } catch (err) {
    if (generation !== loadGeneration || controller.signal.aborted) return;
    rateLimited.value = isOpenAlexRateLimitError(err);
    errorNotFound.value = err instanceof ApiError && err.status === 404;
    error.value = formatApiError(err, 'Dataset not found');
  } finally {
    if (generation === loadGeneration) {
      clearSlowCalculationTimer();
      loadAbortController = null;
      loading.value = false;
    }
  }
}

const datasetResearchers = computed(() => dataset.value?.enabled_researchers ?? []);
const {
  availablePublicationTypes,
  clearPublicationTypes,
  filteredResearchers: filteredEnabledResearchers,
  filterActive: publicationTypeFilterActive,
  selectAllPublicationTypes,
  selectedPublicationTypes,
  togglePublicationType,
} = usePublicationTypeFilter(datasetResearchers);

const filteredScore = computed(() => filteredEnabledResearchers.value.length);
const displayedResearchers = computed(() =>
  isStaticSnapshot.value
    ? (dataset.value?.enabled_researchers ?? [])
    : filteredEnabledResearchers.value,
);
const unfilteredScore = computed(() => dataset.value?.s_index ?? 0);
const displayedScore = computed(() =>
  isStaticSnapshot.value ? unfilteredScore.value : filteredScore.value,
);

function cancelPendingLoad() {
  loadGeneration += 1;
  loadAbortController?.abort();
  loadAbortController = null;
  clearSlowCalculationTimer();
}

onMounted(loadDataset);
onBeforeUnmount(cancelPendingLoad);
watch(() => route.fullPath, loadDataset);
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
      <h1 class="mt-4 text-lg font-bold text-gray-900">
        {{ errorNotFound ? 'No results found' : 'Temporarily unavailable' }}
      </h1>
      <p class="mt-2 text-[13px] text-gray-500">{{ error }}</p>
      <button
        v-if="!errorNotFound"
        type="button"
        class="mt-5 min-h-11 rounded-lg border border-emerald-200 bg-emerald-50 px-5 text-[13px] font-semibold text-emerald-700 hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        @click="loadDataset"
      >
        Try again
      </button>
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

        <EnabledResearcherList
          :researchers="displayedResearchers"
          accent="emerald"
          empty-message="No qualifying external researchers match the current publication type selection."
          show-empty-icon
        >
          <template #empty-actions>
            <button
              class="mt-3 text-[13px] font-medium text-emerald-600 hover:underline"
              @click="selectAllPublicationTypes"
            >
              Select all publication types
            </button>
          </template>
        </EnabledResearcherList>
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
