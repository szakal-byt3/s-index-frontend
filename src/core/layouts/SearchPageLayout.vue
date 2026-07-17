<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ArrowLeft } from '@lucide/vue';
import SearchBar from '@/core/components/SearchBar.vue';

withDefaults(
  defineProps<{
    searchQuery?: string;
    accent?: 'amber' | 'emerald';
  }>(),
  {
    searchQuery: '',
    accent: 'amber',
  },
);

const router = useRouter();

function goBack() {
  if (window.history.length > 1) router.back();
  else router.push({ name: 'home' });
}
</script>

<template>
  <div class="max-w-5xl mx-auto px-4 py-4 sm:px-6 sm:py-6">
    <div
      class="sticky top-14 z-40 -mx-4 px-4 py-2 bg-white border-b border-gray-100 mb-5 sm:-mx-6 sm:px-6 sm:py-3 sm:mb-6"
    >
      <div class="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Go back"
          class="flex h-11 w-11 items-center justify-center rounded-lg text-[13px] text-gray-500 font-medium group shrink-0 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:h-auto sm:w-auto sm:justify-start sm:gap-1.5 sm:px-2 sm:py-2"
          :class="accent === 'emerald' ? 'hover:text-emerald-600' : 'hover:text-amber-600'"
          @click="goBack"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          <span class="hidden group-hover:underline underline-offset-2 sm:inline">Back</span>
        </button>

        <SearchBar :initial-query="searchQuery" class="min-w-0 flex-1" compact />
      </div>
    </div>

    <slot />
  </div>
</template>
