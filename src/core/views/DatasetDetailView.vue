<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Calendar, Database, ExternalLink, FileText, Tag, UserRound, UsersRound } from '@lucide/vue';

import { formatApiError, getDatasetDetail, type DatasetDetail } from '@/core/api/openalex';
import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
import { compactNumber, displayDoi, doiHref } from '@/core/utils/openalexIds';
import PublicationTypeFilter from '@/core/components/PublicationTypeFilter.vue';

const route = useRoute();
const loading = ref(true);
const error = ref('');
const dataset = ref<DatasetDetail | null>(null);
const selectedPublicationTypes = ref<string[]>([]);

const datasetId = computed(() => String(route.params.id || ''));
const datasetDoiHref = computed(() => doiHref(dataset.value?.doi));

async function loadDataset() {
  loading.value = true;
  error.value = '';
  dataset.value = null;
  selectedPublicationTypes.value = [];

  try {
    dataset.value = await getDatasetDetail(datasetId.value);
  } catch (err) {
    error.value = formatApiError(err, 'Dataset not found');
  } finally {
    loading.value = false;
  }
}

const availablePublicationTypes = computed(() => {
  const types = dataset.value?.enabled_researchers.flatMap((researcher) =>
    researcher.source_works?.map((work) => work.type).filter(Boolean) ?? [],
  ) ?? [];

  return [...new Set(types)].sort() as string[];
});

const filteredEnabledResearchers = computed(() => {
  const researchers = dataset.value?.enabled_researchers ?? [];

  if (!selectedPublicationTypes.value.length) return [];

  return researchers.filter((researcher) =>
    researcher.source_works?.some((work) =>
      work.type && selectedPublicationTypes.value.includes(work.type),
    ),
  );
});

const filteredScore = computed(() => filteredEnabledResearchers.value.length);
const unfilteredScore = computed(() => dataset.value?.s_index ?? 0);

const publicationTypeFilterActive = computed(() => {
  const availableTypes = availablePublicationTypes.value;
  if (!availableTypes.length) return false;
  return (
    selectedPublicationTypes.value.length !== availableTypes.length
    || availableTypes.some((type) => !selectedPublicationTypes.value.includes(type))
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
    <div v-if="loading" class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm">
      <div class="mx-auto h-8 w-8 border-2 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
      <p class="mt-4 text-[13px] text-gray-500">Loading dataset from OpenAlex...</p>
    </div>

    <div v-else-if="error" class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm">
      <Database class="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
      <h1 class="mt-4 text-lg font-bold text-gray-900">No results found</h1>
      <p class="mt-2 text-[13px] text-gray-500">{{ error }}</p>
    </div>

    <template v-else-if="dataset">
      <section class="bg-white rounded-2xl border border-gray-200/80 p-6 sm:p-8 mb-6 shadow-sm shadow-gray-100/50 dataset-glow">
        <div class="flex flex-col sm:flex-row justify-between items-start gap-6">
          <div class="space-y-2 flex-1">
            <div class="flex items-center gap-2 mb-1">
              <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Dataset</span>
              <!--<span v-if="dataset.type" class="text-[10px] font-bold uppercase tracking-wider text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">{{ dataset.type }}</span>-->
            </div>

            <h1 class="text-2xl font-extrabold text-gray-900 tracking-tight">
              {{ dataset.title || dataset.id }}
            </h1>

            <div class="flex flex-wrap items-center gap-4 text-[13px] text-gray-500">
              <span v-if="dataset.publication_year" class="flex items-center gap-1.5"><Calendar class="w-3.5 h-3.5" /> {{ dataset.publication_year }}</span>
              <span v-if="dataset.field || dataset.domain" class="flex items-center gap-1.5"><Tag class="w-3.5 h-3.5" /> {{ dataset.field || dataset.domain }}</span>
              <span class="flex items-center gap-1.5"><FileText class="w-3.5 h-3.5" /> {{ compactNumber(dataset.cited_by_count) }} citing works</span>
            </div>

            <div class="flex flex-wrap items-center gap-2 pt-1">
              <a
                v-if="datasetDoiHref"
                :href="datasetDoiHref"
                target="_blank"
                rel="noopener"
                class="text-[12px] text-gray-400 font-mono hover:text-emerald-600 underline-offset-2 hover:underline"
              >
                {{ displayDoi(dataset.doi) }}
              </a>
              <span v-else class="text-[12px] text-gray-400 font-mono">{{ displayDoi(dataset.doi) }}</span>

              <a
                v-if="dataset.landing_page_url"
                :href="dataset.landing_page_url"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-1 text-[12px] text-gray-400 hover:text-emerald-600 underline-offset-2 hover:underline"
              >
                OpenAlex source <ExternalLink class="w-3 h-3" />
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

          <div class="flex flex-col items-center gap-2">
            <div class="badge-gradient-green rounded-2xl px-7 py-5 text-center shadow-lg shadow-emerald-500/20">
              <div class="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60 mb-1">Dataset S</div>
              <div class="text-5xl font-black text-white tracking-tight leading-none">{{ filteredScore }}</div>
              <div class="text-[9px] text-white/50 mt-1 font-medium">unique users</div>
            </div>
            <div
              v-if="publicationTypeFilterActive"
              class="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-700"
            >
              Unfiltered dataset users: {{ compactNumber(unfilteredScore) }}
            </div>
          </div>
        </div>
      </section>

      <section class="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-sm shadow-gray-100/30">
        <div class="px-5 py-3 border-b border-gray-100 bg-emerald-50/20">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">Researchers Who Used This Dataset</h2>
            <span class="text-[10px] text-emerald-600 font-medium">{{ filteredScore }} unique</span>
          </div>
          <PublicationTypeFilter
            accent="emerald"
            :types="availablePublicationTypes"
            :selected-types="selectedPublicationTypes"
            @toggle="togglePublicationType"
            @select-all="selectAllPublicationTypes"
            @clear="clearPublicationTypes"
          />
        </div>

        <div v-if="filteredEnabledResearchers.length" class="divide-y divide-gray-100/70">
          <div v-for="(researcher, index) in filteredEnabledResearchers" :key="researcher.openalex_id" class="px-5 py-3.5 hover:bg-emerald-50/20">
            <div class="flex items-start gap-3">
              <div class="w-6 h-6 rounded bg-emerald-50 flex items-center justify-center shrink-0 mt-0.5">
                <span class="text-[10px] font-bold text-emerald-600">{{ (index as number) + 1 }}</span>
              </div>

              <div class="flex-1 min-w-0">
                <RouterLink
                  :to="{ name: 'author-openalex', params: { id: researcher.openalex_id } }"
                  class="text-[13px] font-semibold text-gray-900 hover:text-emerald-600 hover:underline underline-offset-2"
                >
                  {{ researcher.display_name || researcher.raw_author_name || researcher.openalex_id }}
                </RouterLink>
                <div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-500">
                  <FileText class="w-3.5 h-3.5" />
                  <span class="truncate">{{ sourceWorkLabel(researcher.source_works) }}</span>
                  <span v-if="researcher.source_works && researcher.source_works.length > 1" class="text-gray-400 shrink-0">
                    +{{ researcher.source_works.length - 1 }} more
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="py-16 text-center">
          <UsersRound class="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
          <p class="mt-4 text-[13px] text-gray-400">No qualifying external researchers match the current publication type selection.</p>
          <button class="mt-2 text-[13px] text-emerald-600 hover:underline font-medium" @click="selectAllPublicationTypes">Select all publication types</button>
        </div>
      </section>

      <p class="text-center text-[10px] text-gray-400 mt-5">
        Data sourced from
        <a href="https://openalex.org" class="text-gray-500 hover:text-emerald-600 underline underline-offset-2">OpenAlex</a>.
      </p>
    </template>
  </SearchPageLayout>
</template>
