<script setup lang="ts">
import { computed } from 'vue';

import type { ResearcherLeaderboardEntry } from '@/core/data/leaderboards';
import { compactNumber } from '@/core/utils/openalexIds';

// `ranked: false` is for curated sets like Hidden Stewards, which arrive in a
// hand-picked order that carries no ordering meaning. Showing rank badges over
// them would assert a ranking the data does not support.
const props = withDefaults(
  defineProps<{
    entries: ResearcherLeaderboardEntry[];
    ranked?: boolean;
  }>(),
  {
    ranked: true,
  },
);

const listTag = computed(() => (props.ranked ? 'ol' : 'ul'));
const rowColumns = computed(() =>
  props.ranked
    ? 'grid-cols-[2.25rem_minmax(0,1fr)_auto] lg:grid-cols-[2.5rem_minmax(0,1fr)_8rem_4rem_5.5rem_4.75rem_5rem]'
    : 'grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_8rem_4rem_5.5rem_4.75rem_5rem]',
);

function datasetCountLabel(count: number) {
  return `${compactNumber(count)} ${count === 1 ? 'dataset' : 'datasets'}`;
}
</script>

<template>
  <div
    class="overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-sm shadow-gray-100/30"
  >
    <div
      class="hidden lg:grid gap-4 border-b border-gray-100 bg-gray-50/60 px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400"
      :class="
        ranked
          ? 'lg:grid-cols-[2.5rem_minmax(0,1fr)_8rem_4rem_5.5rem_4.75rem_5rem]'
          : 'lg:grid-cols-[minmax(0,1fr)_8rem_4rem_5.5rem_4.75rem_5rem]'
      "
      aria-hidden="true"
    >
      <span v-if="ranked">Rank</span>
      <span>Researcher</span>
      <span>Domain</span>
      <span class="text-right">h-index</span>
      <span class="text-right">Citations</span>
      <span class="text-right">Datasets</span>
      <span class="text-right">S-index</span>
    </div>

    <component :is="listTag" class="divide-y divide-gray-100/80">
      <li v-for="(researcher, index) in entries" :key="researcher.openalexId">
        <RouterLink
          :to="{ name: 'author-openalex', params: { id: researcher.openalexId } }"
          :aria-label="
            ranked
              ? `Rank ${index + 1}: ${researcher.name}, S-index ${researcher.sIndex}`
              : `${researcher.name}, S-index ${researcher.sIndex}`
          "
          class="grid gap-3 px-4 py-4 text-left transition-colors hover:bg-amber-50/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400 lg:gap-4 lg:px-5 lg:items-center"
          :class="rowColumns"
        >
          <span
            v-if="ranked"
            class="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[11px] font-bold text-amber-700"
          >
            {{ index + 1 }}
          </span>

          <span class="min-w-0">
            <span class="block truncate text-[13px] font-semibold text-gray-900">{{
              researcher.name
            }}</span>
            <span class="mt-1 block truncate font-mono text-[10px] text-gray-400">{{
              researcher.openalexId
            }}</span>
            <span class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-400 lg:hidden">
              <span>{{ researcher.domain }}</span>
              <span>h-index {{ compactNumber(researcher.hIndex) }}</span>
              <span>{{ compactNumber(researcher.citedByCount) }} citations</span>
              <span>{{ datasetCountLabel(researcher.numDatasets) }}</span>
            </span>
          </span>

          <span class="hidden truncate text-[11px] font-medium text-gray-500 lg:block">{{
            researcher.domain
          }}</span>
          <span class="hidden text-right text-[12px] tabular-nums text-gray-500 lg:block">{{
            compactNumber(researcher.hIndex)
          }}</span>
          <span class="hidden text-right text-[12px] tabular-nums text-gray-500 lg:block">{{
            compactNumber(researcher.citedByCount)
          }}</span>
          <span class="hidden text-right text-[12px] tabular-nums text-gray-500 lg:block">{{
            compactNumber(researcher.numDatasets)
          }}</span>

          <span class="text-right">
            <span
              class="block text-[10px] font-bold uppercase tracking-[0.1em] text-gray-400 lg:hidden"
              >S-index</span
            >
            <span class="block text-[17px] font-extrabold tabular-nums text-amber-600">{{
              compactNumber(researcher.sIndex)
            }}</span>
          </span>
        </RouterLink>
      </li>
    </component>
  </div>
</template>
