<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Search } from '@lucide/vue';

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
  await router.push({ name: 'search', query: { q: trimmed } });
  loading.value = false;
}
</script>

<template>
  <form :class="compact ? 'w-full' : 'w-full max-w-lg mx-auto'" @submit.prevent="submitSearch">
    <div
      class="flex items-center gap-2 p-1.5 bg-white rounded-xl border border-gray-300/80 shadow-sm shadow-gray-200/50 focus-within:border-amber-400 focus-within:shadow-lg focus-within:shadow-amber-500/8 transition-all duration-200"
    >
      <div class="pl-3 text-gray-400">
        <Search class="w-5 h-5" aria-hidden="true" />
      </div>

      <label class="sr-only" for="s-index-search">Search by name, ORCID, or OpenAlex ID</label>
      <input
        id="s-index-search"
        v-model="query"
        type="search"
        placeholder="Name, ORCID, or OpenAlex ID"
        class="flex-1 bg-transparent text-[15px] py-3 text-gray-900 placeholder:text-gray-400"
      />

      <button
        type="submit"
        :disabled="loading || !query.trim()"
        class="badge-gradient text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:shadow-md hover:shadow-amber-500/20 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
      >
        <div v-if="loading" class="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        <span v-else>{{ buttonLabel }}</span>
      </button>
    </div>
  </form>
</template>
