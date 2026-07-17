<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Search } from '@lucide/vue';

import {
  getSearchKind,
  normalizeOpenAlexAuthorId,
  normalizeOpenAlexWorkId,
  normalizeOrcid,
} from '@/core/utils/openalexIds';

const props = withDefaults(
  defineProps<{
    initialQuery?: string;
    compact?: boolean;
    buttonLabel?: string;
  }>(),
  {
    initialQuery: '',
    compact: false,
    buttonLabel: 'Search',
  },
);

const router = useRouter();
const query = ref(props.initialQuery);
const loading = ref(false);

watch(
  () => props.initialQuery,
  (value) => {
    query.value = value;
  },
);

async function submitSearch() {
  const trimmed = query.value.trim();
  if (!trimmed || loading.value) return;

  loading.value = true;
  try {
    const kind = getSearchKind(trimmed);

    if (kind === 'openalex-author') {
      await router.push({
        name: 'author-openalex',
        params: { id: normalizeOpenAlexAuthorId(trimmed)! },
      });
    } else if (kind === 'openalex-work') {
      await router.push({
        name: 'dataset-detail',
        params: { id: normalizeOpenAlexWorkId(trimmed)! },
      });
    } else if (kind === 'orcid') {
      await router.push({
        name: 'author-orcid',
        params: { orcid: normalizeOrcid(trimmed)! },
      });
    } else {
      await router.push({ name: 'search', query: { q: trimmed } });
    }
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <form :class="compact ? 'w-full' : 'w-full max-w-lg mx-auto'" @submit.prevent="submitSearch">
    <div
      class="flex min-w-0 items-center gap-1.5 p-1 bg-white rounded-xl border border-gray-300/80 shadow-sm shadow-gray-200/50 focus-within:border-amber-400 focus-within:shadow-lg focus-within:shadow-amber-500/8 transition-[border-color,box-shadow] duration-200 sm:gap-2 sm:p-1.5"
    >
      <div class="pl-2.5 text-gray-400 sm:pl-3">
        <Search class="w-5 h-5" aria-hidden="true" />
      </div>

      <label class="sr-only" for="s-index-search">Search by name, ORCID, or OpenAlex ID</label>
      <input
        id="s-index-search"
        v-model="query"
        type="search"
        placeholder="Name, ORCID, or OpenAlex ID"
        autocomplete="off"
        class="min-w-0 w-full flex-1 overflow-hidden text-ellipsis bg-transparent text-[15px] py-3 text-gray-900 placeholder:text-gray-400"
      />

      <button
        type="submit"
        :disabled="loading || !query.trim()"
        class="badge-gradient min-h-11 text-white px-3.5 py-2 rounded-lg text-sm font-semibold hover:shadow-md hover:shadow-amber-500/20 disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed flex items-center gap-2 shrink-0 sm:px-5"
      >
        <div
          v-if="loading"
          class="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
        />
        <span v-else>{{ buttonLabel }}</span>
      </button>
    </div>
  </form>
</template>
