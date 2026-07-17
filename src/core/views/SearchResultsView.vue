<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Database, SearchX, UserRound } from '@lucide/vue';

import {
  formatApiError,
  isOpenAlexRateLimitError,
  searchAuthors,
  type AuthorSummary,
} from '@/core/api/openalex';
import ApiRateLimitNotice from '@/core/components/ApiRateLimitNotice.vue';
import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
import {
  compactNumber,
  getSearchKind,
  normalizeOpenAlexAuthorId,
  normalizeOpenAlexWorkId,
  normalizeOrcid,
} from '@/core/utils/openalexIds';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const error = ref('');
const rateLimited = ref(false);
const results = ref<AuthorSummary[]>([]);
const totalCount = ref(0);
let searchGeneration = 0;
let searchAbortController: AbortController | null = null;

const query = computed(() => String(route.query.q || '').trim());

async function runSearch() {
  const generation = ++searchGeneration;
  searchAbortController?.abort();
  searchAbortController = null;

  const currentQuery = query.value;
  loading.value = false;
  error.value = '';
  rateLimited.value = false;
  results.value = [];
  totalCount.value = 0;

  if (!currentQuery) return;

  const kind = getSearchKind(currentQuery);
  const authorId = normalizeOpenAlexAuthorId(currentQuery);
  const workId = normalizeOpenAlexWorkId(currentQuery);
  const orcid = normalizeOrcid(currentQuery);

  if (kind === 'openalex-work' && workId) {
    await router.replace({
      name: 'dataset-detail',
      params: { id: workId },
    });
    return;
  }

  if (kind === 'openalex-author' && authorId) {
    await router.replace({
      name: 'author-openalex',
      params: { id: authorId },
    });
    return;
  }

  if (kind === 'orcid' && orcid) {
    await router.replace({
      name: 'author-orcid',
      params: { orcid },
    });
    return;
  }

  loading.value = true;
  const controller = new AbortController();
  searchAbortController = controller;
  try {
    const response = await searchAuthors(currentQuery, 10, controller.signal);
    if (generation !== searchGeneration) return;
    results.value = response.results;
    totalCount.value = response.count;
  } catch (err) {
    if (generation !== searchGeneration || controller.signal.aborted) return;
    rateLimited.value = isOpenAlexRateLimitError(err);
    error.value = formatApiError(err, 'Search failed.');
  } finally {
    if (generation === searchGeneration) {
      searchAbortController = null;
      loading.value = false;
    }
  }
}

function cancelPendingSearch() {
  searchGeneration += 1;
  searchAbortController?.abort();
  searchAbortController = null;
}

onMounted(runSearch);
onBeforeUnmount(cancelPendingSearch);
watch(query, runSearch);
</script>

<template>
  <SearchPageLayout :search-query="query">
    <section class="mb-6">
      <h1 class="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
        Search results
      </h1>
      <p class="mt-1 text-[13px] text-gray-500">
        <span v-if="query">Showing possible OpenAlex author matches for “{{ query }}”.</span>
        <span v-else>Enter a name, ORCID, or OpenAlex author ID above.</span>
      </p>
    </section>

    <div
      v-if="loading"
      class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm"
    >
      <div
        class="mx-auto h-8 w-8 border-2 border-amber-200 border-t-amber-500 rounded-full animate-spin"
      />
      <p class="mt-4 text-[13px] text-gray-500">Searching OpenAlex...</p>
    </div>

    <ApiRateLimitNotice v-else-if="rateLimited" />

    <div
      v-else-if="error"
      class="bg-red-50/80 border border-red-200 rounded-xl p-6 text-sm text-red-700"
    >
      {{ error }}
    </div>

    <div
      v-else-if="query && results.length === 0"
      class="bg-white rounded-xl border border-gray-200/80 p-10 text-center shadow-sm"
    >
      <SearchX class="w-10 h-10 mx-auto text-gray-300" aria-hidden="true" />
      <h2 class="mt-4 text-lg font-bold text-gray-900">No results found</h2>
      <p class="mt-2 text-[13px] text-gray-500">
        Try a different name, ORCID, or OpenAlex author ID.
      </p>
    </div>

    <div
      v-else-if="results.length"
      class="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-sm shadow-gray-100/30"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 bg-gray-50/30 px-4 py-3 sm:px-5"
      >
        <h2 class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">
          Possible matches
        </h2>
        <span class="text-[10px] text-gray-400 font-medium"
          >{{ compactNumber(totalCount) }} total in OpenAlex</span
        >
      </div>

      <div class="divide-y divide-gray-100/70">
        <RouterLink
          v-for="author in results"
          :key="author.openalex_id"
          :to="{ name: 'author-openalex', params: { id: author.openalex_id } }"
          class="block px-4 py-4 hover:bg-amber-50/20 text-left sm:px-5"
        >
          <div class="flex items-start gap-4">
            <div
              class="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0 mt-0.5"
            >
              <UserRound class="w-4 h-4 text-amber-600" aria-hidden="true" />
            </div>

            <div class="flex-1 min-w-0">
              <div class="flex items-baseline gap-2 flex-wrap">
                <h3 class="text-[14px] font-semibold text-gray-900">
                  {{ author.display_name || author.longest_name }}
                </h3>
                <span class="text-[11px] text-gray-400 font-mono">{{ author.openalex_id }}</span>
              </div>
              <p class="mt-1 text-[12px] text-gray-500">
                {{ author.institution?.display_name || 'No institution listed' }}
              </p>
              <div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-gray-400">
                <span>{{ author.field || author.domain || 'No field listed' }}</span>
                <span>{{ compactNumber(author.works_count) }} works</span>
                <span>{{ compactNumber(author.cited_by_count) }} citations</span>
                <span>h-index: {{ compactNumber(author.h_index) }}</span>
              </div>
            </div>

            <div class="hidden sm:flex items-center gap-1 text-[11px] text-gray-400 shrink-0 pt-1">
              <Database class="w-3.5 h-3.5" aria-hidden="true" />
              View S-index
            </div>
          </div>
        </RouterLink>
      </div>
    </div>
  </SearchPageLayout>
</template>
