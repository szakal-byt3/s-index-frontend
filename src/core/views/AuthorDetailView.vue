<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Database, Share2, UserRound, UsersRound } from '@lucide/vue';

import {
  ApiError,
  formatApiError,
  getAuthorByOpenAlexId,
  getAuthorByOrcid,
  isOpenAlexRateLimitError,
  type AuthorDetail,
  type DatasetContribution,
  type EnabledResearcher,
} from '@/core/api/openalex';
import ApiRateLimitNotice from '@/core/components/ApiRateLimitNotice.vue';
import EnabledResearcherList from '@/core/components/EnabledResearcherList.vue';
import OrcidIcon from '@/core/components/icons/OrcidIcon.vue';
import PublicationTypeFilter from '@/core/components/PublicationTypeFilter.vue';
import { usePublicationTypeFilter } from '@/core/composables/usePublicationTypeFilter';
import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
import { compactNumber, displayDoi } from '@/core/utils/openalexIds';

const route = useRoute();
const loading = ref(true);
const error = ref('');
const errorNotFound = ref(false);
const rateLimited = ref(false);
const calculationIsSlow = ref(false);
const author = ref<AuthorDetail | null>(null);
const activeDatasetIds = ref<Set<string>>(new Set());

const lookupQuery = computed(() => String(route.params.id || route.params.orcid || ''));

let slowCalculationTimer: ReturnType<typeof setTimeout> | null = null;
let loadGeneration = 0;
let loadAbortController: AbortController | null = null;

function clearSlowCalculationTimer() {
  if (slowCalculationTimer) clearTimeout(slowCalculationTimer);
  slowCalculationTimer = null;
}

async function loadAuthor() {
  const generation = ++loadGeneration;
  loadAbortController?.abort();
  const controller = new AbortController();
  loadAbortController = controller;

  loading.value = true;
  error.value = '';
  errorNotFound.value = false;
  rateLimited.value = false;
  calculationIsSlow.value = false;
  clearSlowCalculationTimer();
  slowCalculationTimer = setTimeout(() => {
    if (generation === loadGeneration) calculationIsSlow.value = true;
  }, 2000);
  author.value = null;
  activeDatasetIds.value = new Set();
  clearPublicationTypes();

  const isOrcidLookup = route.name === 'author-orcid';
  const identifier = String(isOrcidLookup ? route.params.orcid : route.params.id);

  try {
    const data = isOrcidLookup
      ? await getAuthorByOrcid(identifier, controller.signal)
      : await getAuthorByOpenAlexId(identifier, controller.signal);
    if (generation !== loadGeneration) return;
    author.value = data;
    activeDatasetIds.value = new Set((data.datasets || []).map((dataset) => dataset.id));
  } catch (err) {
    if (generation !== loadGeneration || controller.signal.aborted) return;
    rateLimited.value = isOpenAlexRateLimitError(err);
    errorNotFound.value = err instanceof ApiError && err.status === 404;
    error.value = formatApiError(err, 'Author not found');
  } finally {
    if (generation === loadGeneration) {
      clearSlowCalculationTimer();
      loadAbortController = null;
      loading.value = false;
    }
  }
}

const activeDatasets = computed(() => {
  if (!author.value) return [];
  return author.value.datasets.filter((dataset) => activeDatasetIds.value.has(dataset.id));
});

const activeEnabledResearchers = computed(() => {
  const byId = new Map<string, EnabledResearcher>();

  for (const dataset of activeDatasets.value) {
    for (const researcher of dataset.enabled_researchers || []) {
      if (!researcher.openalex_id) continue;
      const existing = byId.get(researcher.openalex_id);
      const datasetLink = { id: dataset.id, title: dataset.title, doi: dataset.doi };
      if (!existing) {
        byId.set(researcher.openalex_id, {
          ...researcher,
          datasets: [datasetLink],
          source_works: [...(researcher.source_works || [])],
        });
      } else {
        if (!existing.datasets?.some((item) => item.id === dataset.id)) {
          existing.datasets = [...(existing.datasets || []), datasetLink];
        }
        for (const sourceWork of researcher.source_works || []) {
          if (!existing.source_works?.some((item) => item.id === sourceWork.id)) {
            existing.source_works = [...(existing.source_works || []), sourceWork];
          }
        }
      }
    }
  }

  return [...byId.values()].sort((a, b) =>
    (a.display_name || '').localeCompare(b.display_name || ''),
  );
});

const {
  availablePublicationTypes,
  clearPublicationTypes,
  filteredResearchers: filteredEnabledResearchers,
  filterActive: publicationTypeFilterActive,
  selectAllPublicationTypes,
  selectedPublicationTypes,
  togglePublicationType,
} = usePublicationTypeFilter(activeEnabledResearchers);

const filteredScore = computed(() => filteredEnabledResearchers.value.length);

const unfilteredScore = computed(() => author.value?.s_index ?? author.value?.['s-index'] ?? 0);
const activeDatasetCount = computed(() => activeDatasets.value.length);

const datasetFilterActive = computed(() => {
  if (!author.value) return false;
  return (
    activeDatasetIds.value.size !== author.value.datasets.length ||
    author.value.datasets.some((dataset) => !activeDatasetIds.value.has(dataset.id))
  );
});

const filtersActive = computed(
  () => datasetFilterActive.value || publicationTypeFilterActive.value,
);

function toggleDataset(dataset: DatasetContribution) {
  const next = new Set(activeDatasetIds.value);
  if (next.has(dataset.id)) next.delete(dataset.id);
  else next.add(dataset.id);
  activeDatasetIds.value = next;
}

function resetDatasets() {
  if (!author.value) return;
  activeDatasetIds.value = new Set(author.value.datasets.map((dataset) => dataset.id));
}

function cancelPendingLoad() {
  loadGeneration += 1;
  loadAbortController?.abort();
  loadAbortController = null;
  clearSlowCalculationTimer();
}

onMounted(loadAuthor);
onBeforeUnmount(cancelPendingLoad);
watch(() => route.fullPath, loadAuthor);
</script>

<template>
  <SearchPageLayout :search-query="lookupQuery">
    <div
      v-if="loading"
      class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm"
    >
      <div
        class="mx-auto h-8 w-8 border-2 border-amber-200 border-t-amber-500 rounded-full animate-spin"
      />
      <p class="mt-4 text-[13px] text-gray-500">Calculating S-index from OpenAlex...</p>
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
      <UserRound class="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
      <h1 class="mt-4 text-lg font-bold text-gray-900">
        {{ errorNotFound ? 'No results found' : 'Temporarily unavailable' }}
      </h1>
      <p class="mt-2 text-[13px] text-gray-500">{{ error }}</p>
      <button
        v-if="!errorNotFound"
        type="button"
        class="mt-5 min-h-11 rounded-lg border border-amber-200 bg-amber-50 px-5 text-[13px] font-semibold text-amber-700 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        @click="loadAuthor"
      >
        Try again
      </button>
    </div>

    <template v-else-if="author">
      <section
        class="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-8 mb-6 shadow-sm shadow-gray-100/50"
      >
        <div class="flex flex-col sm:flex-row justify-between items-start gap-4 sm:gap-6">
          <div class="space-y-2">
            <div class="flex items-center gap-2.5 flex-wrap">
              <h1 class="text-xl font-extrabold text-gray-900 tracking-tight sm:text-2xl">
                {{ author.name || author.display_name }}
              </h1>
              <a
                v-if="author.orcid"
                :href="`https://orcid.org/${author.orcid}`"
                target="_blank"
                rel="noopener"
                class="flex items-center gap-1.5 hover:opacity-70"
                title="ORCID iD"
              >
                <OrcidIcon class="w-[17px] h-[17px]" />
                <span class="text-[11px] font-mono text-gray-400 tracking-wide">{{
                  author.orcid
                }}</span>
              </a>
            </div>

            <p class="text-[13px] text-gray-500">
              {{ author.field || author.domain || 'No field listed' }}
              <span v-if="author.institution?.display_name">
                · {{ author.institution.display_name }}</span
              >
            </p>

            <div
              class="flex flex-wrap items-center gap-x-3 gap-y-2 pt-1.5 text-[13px] text-gray-500 sm:gap-x-4"
            >
              <span class="font-mono text-[12px]">{{ author.openalex_id }}</span>
              <span class="flex items-center gap-1.5"
                ><Database class="w-3.5 h-3.5" /> {{ activeDatasetCount }}
                {{ activeDatasetCount === 1 ? 'dataset' : 'datasets' }} included</span
              >
              <span class="flex items-center gap-1.5"
                ><UsersRound class="w-3.5 h-3.5" /> {{ compactNumber(filteredScore) }}
                {{ filteredScore === 1 ? 'researcher' : 'researchers' }} enabled</span
              >
              <span>h-index: {{ compactNumber(author.h_index ?? author['h-index']) }}</span>
              <span
                >{{ compactNumber(author.cited_by_count) }}
                {{ author.cited_by_count === 1 ? 'citation' : 'citations' }}</span
              >
            </div>
          </div>

          <div class="flex w-full items-stretch gap-3 sm:w-auto sm:items-start">
            <div class="flex min-w-0 flex-1 flex-col items-center gap-2 sm:flex-none">
              <div
                class="badge-gradient w-full rounded-2xl px-7 py-5 text-center shadow-lg shadow-amber-500/20 sm:w-auto"
              >
                <div class="text-[11px] font-semibold uppercase tracking-[0.2em] text-white mb-1.5">
                  S-index
                </div>
                <div class="text-[42px] font-extrabold text-white tracking-tight leading-none">
                  {{ compactNumber(filteredScore) }}
                </div>
                <div class="mt-2 text-[11px] font-medium text-white/90">researchers enabled</div>
              </div>
              <div
                v-if="filtersActive"
                class="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-center text-[10px] font-semibold text-amber-700"
              >
                Unfiltered S-index: {{ compactNumber(unfilteredScore) }}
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

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <aside>
          <div
            class="bg-white rounded-xl border border-gray-200/80 p-5 shadow-sm shadow-gray-100/30"
          >
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">
                Datasets
              </h2>
              <button
                class="text-[10px] font-semibold text-emerald-600 hover:underline underline-offset-2"
                @click="resetDatasets"
              >
                Reset
              </button>
            </div>

            <div v-if="author.datasets.length" class="space-y-2">
              <div
                v-for="dataset in author.datasets"
                :key="dataset.id"
                class="px-3 py-3 rounded-lg border relative"
                :class="
                  activeDatasetIds.has(dataset.id)
                    ? 'bg-white border-gray-200/80'
                    : 'bg-gray-50/80 border-gray-100 opacity-50'
                "
              >
                <div class="absolute top-2.5 right-2.5 flex items-center gap-1 text-gray-400">
                  <UsersRound class="w-3 h-3" />
                  <span class="text-[10px] font-medium">{{ dataset.s_index }}</span>
                </div>

                <div class="flex items-start gap-2.5">
                  <button
                    type="button"
                    role="switch"
                    :aria-checked="activeDatasetIds.has(dataset.id)"
                    :aria-label="`Toggle ${dataset.title || dataset.id}`"
                    class="relative mt-0.5 flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full p-1 after:absolute after:-inset-2 after:content-[''] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
                    :class="activeDatasetIds.has(dataset.id) ? 'bg-emerald-500' : 'bg-gray-300'"
                    @click="toggleDataset(dataset)"
                  >
                    <div
                      class="toggle-knob h-4 w-4 rounded-full bg-white shadow-sm"
                      :class="activeDatasetIds.has(dataset.id) ? 'translate-x-4' : 'translate-x-0'"
                    />
                  </button>

                  <RouterLink
                    :to="{ name: 'dataset-detail', params: { id: dataset.id } }"
                    class="min-w-0 pr-12 text-left group"
                  >
                    <p
                      class="text-[12px] font-semibold text-gray-800 leading-snug group-hover:text-emerald-700"
                    >
                      {{ dataset.title || dataset.id }}
                    </p>
                    <p class="mt-1 break-all font-mono text-[10px] tracking-wide text-gray-400">
                      {{ displayDoi(dataset.doi) }}
                    </p>
                  </RouterLink>
                </div>
              </div>
            </div>

            <p v-else class="text-[12px] text-gray-400 leading-relaxed">
              This author does not currently have any cited OpenAlex dataset records available for
              S-index calculation.
            </p>
          </div>
        </aside>

        <section class="lg:col-span-2">
          <div
            class="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-sm shadow-gray-100/30"
          >
            <div class="border-b border-gray-100 bg-gray-50/30 px-4 py-3.5 sm:px-5">
              <div class="flex items-center justify-between gap-3">
                <h2 class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">
                  Researchers Enabled
                </h2>
                <span class="text-[10px] text-gray-400 font-medium"
                  >{{ compactNumber(filteredScore) }} unique</span
                >
              </div>
              <PublicationTypeFilter
                :types="availablePublicationTypes"
                :selected-types="selectedPublicationTypes"
                @toggle="togglePublicationType"
                @select-all="selectAllPublicationTypes"
                @clear="clearPublicationTypes"
              />
            </div>

            <EnabledResearcherList
              :researchers="filteredEnabledResearchers"
              empty-message="No researchers match the current dataset or publication type selection."
              show-dataset-context
            >
              <template #empty-actions>
                <div class="mt-3 flex flex-wrap justify-center gap-3">
                  <button
                    class="text-[13px] font-medium text-amber-600 hover:underline"
                    @click="resetDatasets"
                  >
                    Reset datasets
                  </button>
                  <button
                    class="text-[13px] font-medium text-amber-600 hover:underline"
                    @click="selectAllPublicationTypes"
                  >
                    Select all publication types
                  </button>
                </div>
              </template>
            </EnabledResearcherList>
          </div>

          <p class="text-center text-[10px] text-gray-400 mt-5">
            Data sourced from
            <a
              href="https://openalex.org"
              class="text-gray-500 hover:text-amber-600 underline underline-offset-2"
              >OpenAlex</a
            >.
          </p>
        </section>
      </div>
    </template>
  </SearchPageLayout>
</template>
