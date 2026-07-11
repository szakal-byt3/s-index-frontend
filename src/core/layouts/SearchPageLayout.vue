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
  <div class="max-w-5xl mx-auto px-6 py-6">
    <div class="sticky top-14 z-40 -mx-6 px-6 py-3 bg-white/90 backdrop-blur-lg border-b border-gray-100 mb-6">
      <div class="flex flex-col sm:flex-row gap-3 sm:items-center">
        <button
          type="button"
          class="flex items-center gap-1.5 text-[13px] text-gray-500 font-medium group shrink-0"
          :class="accent === 'emerald' ? 'hover:text-emerald-600' : 'hover:text-amber-600'"
          @click="goBack"
        >
          <ArrowLeft class="w-4 h-4" aria-hidden="true" />
          <span class="group-hover:underline underline-offset-2">Back</span>
        </button>

        <SearchBar :initial-query="searchQuery" compact />
      </div>
    </div>

    <slot />
  </div>
</template>
