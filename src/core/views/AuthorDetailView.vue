<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { BookOpen, Database, FileText, Share2, UserRound, UsersRound } from '@lucide/vue';

import {
  formatApiError,
  getAuthorByOpenAlexId,
  getAuthorByOrcid,
  type AuthorDetail,
  type DatasetContribution,
  type EnabledResearcher,
} from '@/core/api/openalex';
import OrcidIcon from '@/core/components/icons/OrcidIcon.vue';
import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
import { compactNumber, displayDoi, doiHref } from '@/core/utils/openalexIds';
import PublicationTypeFilter from '@/core/components/PublicationTypeFilter.vue';

const route = useRoute();
const loading = ref(true);
const error = ref('');
const author = ref<AuthorDetail | null>(null);
const activeDatasetIds = ref<Set<string>>(new Set());
const selectedPublicationTypes = ref<string[]>([]);

const lookupQuery = computed(() => String(route.params.id || route.params.orcid || ''));

async function loadAuthor() {
  loading.value = true;
  error.value = '';
  author.value = null;
  activeDatasetIds.value = new Set();
  selectedPublicationTypes.value = [];

  try {
    const data = route.name === 'author-orcid'
      ? await getAuthorByOrcid(String(route.params.orcid))
      : await getAuthorByOpenAlexId(String(route.params.id));
    author.value = data;
    activeDatasetIds.value = new Set((data.datasets || []).map((dataset) => dataset.id));
  } catch (err) {
    error.value = formatApiError(err, 'Author not found');
  } finally {
    loading.value = false;
  }
}

const activeDatasets = computed(() => {
  if (!author.value) return [];
  return author.value.datasets.filter((dataset: any) => activeDatasetIds.value.has(dataset.id));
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

  return [...byId.values()].sort((a, b) => (a.display_name || '').localeCompare(b.display_name || ''));
});

const availablePublicationTypes = computed(() => {
  const types = activeEnabledResearchers.value.flatMap((researcher) =>
    researcher.source_works?.map((work) => work.type).filter(Boolean) ?? [],
  );

  return [...new Set(types)].sort() as string[];
});

const filteredEnabledResearchers = computed(() => {
  if (!selectedPublicationTypes.value.length) return [];

  return activeEnabledResearchers.value.filter((researcher) =>
    researcher.source_works?.some((work) =>
      work.type && selectedPublicationTypes.value.includes(work.type),
    ),
  );
});

const filteredScore = computed(() => filteredEnabledResearchers.value.length);

const unfilteredScore = computed(() => author.value?.s_index ?? author.value?.['s-index'] ?? 0);
const activeDatasetCount = computed(() => activeDatasets.value.length);

const datasetFilterActive = computed(() => {
  if (!author.value) return false;
  return (
    activeDatasetIds.value.size !== author.value.datasets.length
    || author.value.datasets.some((dataset) => !activeDatasetIds.value.has(dataset.id))
  );
});

const publicationTypeFilterActive = computed(() => {
  const availableTypes = availablePublicationTypes.value;
  if (!availableTypes.length) return false;
  return (
    selectedPublicationTypes.value.length !== availableTypes.length
    || availableTypes.some((type) => !selectedPublicationTypes.value.includes(type))
  );
});

const filtersActive = computed(() => datasetFilterActive.value || publicationTypeFilterActive.value);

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

function toggleDataset(dataset: DatasetContribution) {
  const next = new Set(activeDatasetIds.value);
  if (next.has(dataset.id)) next.delete(dataset.id);
  else next.add(dataset.id);
  activeDatasetIds.value = next;
}

function resetDatasets() {
  if (!author.value) return;
  activeDatasetIds.value = new Set(author.value.datasets.map((dataset: any) => dataset.id));
}

function formatDatasetList(researcher: EnabledResearcher) {
  const datasets = researcher.datasets || [];
  const firstDataset = datasets.at(0);

  if (!firstDataset) {
    return 'selected datasets';
  }
  else if (datasets.length === 1) {
    return firstDataset.title || firstDataset.id;
  }
  return `${firstDataset.title || firstDataset.id} and ${datasets.length - 1} other${datasets.length > 2 ? 's' : ''}`;
}

function sourceWorkLabel(researcher: EnabledResearcher) {
  const first = researcher.source_works?.[0];
  if (!first) {
    return 'No citing work title listed';
  }
  return first.title || first.doi || first.id;
}

function sourceWorkIcon(type?: string | null) {
  return type === 'book' || type === 'book-chapter' ? BookOpen : FileText;
}

onMounted(loadAuthor);
watch(() => route.fullPath, loadAuthor);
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
  <SearchPageLayout :search-query="lookupQuery">
    <div v-if="loading" class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm">
      <div class="mx-auto h-8 w-8 border-2 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
      <p class="mt-4 text-[13px] text-gray-500">Calculating S-index from OpenAlex...</p>
    </div>

    <div v-else-if="error" class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm">
      <UserRound class="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
      <h1 class="mt-4 text-lg font-bold text-gray-900">No results found</h1>
      <p class="mt-2 text-[13px] text-gray-500">{{ error }}</p>
    </div>

    <template v-else-if="author">
      <section class="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 mb-6 shadow-sm shadow-gray-100/50">
        <div class="flex flex-col sm:flex-row justify-between items-start gap-6">
          <div class="space-y-1.5">
            <div class="flex items-center gap-2.5 flex-wrap">
              <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">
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
                <span class="text-[11px] font-mono text-gray-400 tracking-wide">{{ author.orcid }}</span>
              </a>
            </div>

            <p class="text-[13px] text-gray-500">
              {{ author.field || author.domain || 'No field listed' }}
              <span v-if="author.institution?.display_name"> · {{ author.institution.display_name }}</span>
            </p>

            <div class="flex flex-wrap items-center gap-4 pt-1 text-[13px] text-gray-500">
              <span class="font-mono text-[12px]">{{ author.openalex_id }}</span>
              <span class="flex items-center gap-1.5"><Database class="w-3.5 h-3.5" /> {{ activeDatasetCount }} datasets included</span>
              <span class="flex items-center gap-1.5"><UsersRound class="w-3.5 h-3.5" /> {{ filteredScore }} researchers enabled</span>
              <span>h-index: {{ compactNumber(author.h_index ?? author['h-index']) }}</span>
              <span>{{ compactNumber(author.cited_by_count) }} citations</span>
            </div>
          </div>

          <div class="flex items-start gap-3">
            <div class="flex flex-col items-center gap-2">
              <div class="badge-gradient rounded-2xl px-7 py-5 text-center shadow-lg shadow-amber-500/20">
                <div class="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60 mb-1">S-Index</div>
                <div class="text-5xl font-black text-white tracking-tight leading-none">{{ filteredScore }}</div>
              </div>
              <div
                v-if="filtersActive"
                class="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-semibold text-amber-700"
              >
                Unfiltered S-index: {{ compactNumber(unfilteredScore) }}
              </div>
            </div>
            <div class="flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-gray-400 bg-gray-50" title="Badge export can be wired later">
              <Share2 class="w-4 h-4" />
              <span class="text-[9px] font-semibold leading-tight text-center whitespace-nowrap tracking-wide uppercase">Badge<br />Soon</span>
            </div>
          </div>
        </div>
      </section>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <aside>
          <div class="bg-white rounded-xl border border-gray-200/80 p-4 shadow-sm shadow-gray-100/30">
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">Datasets</h2>
              <button class="text-[10px] font-semibold text-emerald-600 hover:underline underline-offset-2" @click="resetDatasets">
                Reset
              </button>
            </div>

            <div v-if="author.datasets.length" class="space-y-1.5">
              <div
                v-for="dataset in author.datasets"
                :key="dataset.id"
                class="px-3 py-2.5 rounded-lg border relative"
                :class="activeDatasetIds.has(dataset.id) ? 'bg-white border-gray-200/80' : 'bg-gray-50/80 border-gray-100 opacity-50'"
              >
                <div class="absolute top-2.5 right-2.5 flex items-center gap-1 text-gray-400">
                  <UsersRound class="w-3 h-3" />
                  <span class="text-[9px] font-medium">{{ dataset.s_index }}</span>
                </div>

                <div class="flex items-start gap-2.5">
                  <button
                    type="button"
                    role="switch"
                    :aria-checked="activeDatasetIds.has(dataset.id)"
                    :aria-label="`Toggle ${dataset.title || dataset.id}`"
                    class="shrink-0 w-7 h-[15px] rounded-full p-[2px] flex items-center mt-0.5 cursor-pointer"
                    :class="activeDatasetIds.has(dataset.id) ? 'bg-emerald-500' : 'bg-gray-300'"
                    @click="toggleDataset(dataset)"
                  >
                    <div class="toggle-knob bg-white w-[11px] h-[11px] rounded-full shadow-sm" :class="activeDatasetIds.has(dataset.id) ? 'translate-x-3' : 'translate-x-0'" />
                  </button>

                  <RouterLink :to="{ name: 'dataset-detail', params: { id: dataset.id } }" class="min-w-0 pr-12 text-left group">
                    <p class="text-[11px] font-semibold text-gray-800 leading-snug group-hover:text-emerald-700">
                      {{ dataset.title || dataset.id }}
                    </p>
                    <p class="text-[9px] text-gray-400 font-mono mt-1 tracking-wide">
                      {{ displayDoi(dataset.doi) }}
                    </p>
                  </RouterLink>
                </div>
              </div>
            </div>

            <p v-else class="text-[12px] text-gray-400 leading-relaxed">
              This author does not currently have any cited OpenAlex dataset records available for S-index calculation.
            </p>
          </div>
        </aside>

        <section class="lg:col-span-2">
          <div class="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-sm shadow-gray-100/30">
            <div class="px-5 py-3 border-b border-gray-100 bg-gray-50/30">
              <div class="flex items-center justify-between gap-3">
                <h2 class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">Researchers Enabled</h2>
                <span class="text-[10px] text-gray-400 font-medium">{{ filteredScore }} unique</span>
              </div>
              <PublicationTypeFilter
                :types="availablePublicationTypes"
                :selected-types="selectedPublicationTypes"
                @toggle="togglePublicationType"
                @select-all="selectAllPublicationTypes"
                @clear="clearPublicationTypes"
              />
            </div>

            <div v-if="filteredEnabledResearchers.length" class="divide-y divide-gray-100/70">
              <div v-for="(researcher, index) in filteredEnabledResearchers" :key="researcher.openalex_id" class="px-5 py-3.5 hover:bg-amber-50/20">
                <div class="flex items-start gap-3">
                  <div class="w-6 h-6 rounded bg-amber-50 flex items-center justify-center shrink-0 mt-0.5">
                    <span class="text-[10px] font-bold text-amber-600">{{ (index as number) + 1 }}</span>
                  </div>

                  <div class="flex-1 min-w-0">
                    <RouterLink
                      :to="{ name: 'author-openalex', params: { id: researcher.openalex_id } }"
                      class="text-[13px] font-semibold text-gray-900 hover:text-amber-600 hover:underline underline-offset-2"
                    >
                      {{ researcher.display_name || researcher.raw_author_name || researcher.openalex_id }}
                    </RouterLink>
                    <div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-500">
                      <component :is="sourceWorkIcon(researcher.source_works?.[0]?.type)" class="w-3.5 h-3.5" />
                      <span class="truncate">{{ sourceWorkLabel(researcher) }}</span>
                      <span v-if="researcher.source_works && researcher.source_works.length > 1" class="text-gray-400 shrink-0">
                        +{{ researcher.source_works.length - 1 }} more
                      </span>
                    </div>
                    <div class="mt-0.5 flex items-center gap-1 text-[10px] text-gray-400">
                      <Database class="w-3 h-3" />
                      <span>via {{ formatDatasetList(researcher) }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="py-16 text-center">
              <p class="text-[13px] text-gray-400">No researchers match the current dataset or publication type selection.</p>
              <div class="mt-2 flex justify-center gap-3">
                <button class="text-[13px] text-amber-600 hover:underline font-medium" @click="resetDatasets">Reset datasets</button>
                <button class="text-[13px] text-amber-600 hover:underline font-medium" @click="selectAllPublicationTypes">Select all publication types</button>
              </div>
            </div>
          </div>

          <p class="text-center text-[10px] text-gray-400 mt-5">
            Data sourced from
            <a href="https://openalex.org" class="text-gray-500 hover:text-amber-600 underline underline-offset-2">OpenAlex</a>.
          </p>
        </section>
      </div>
    </template>
  </SearchPageLayout>
</template>
