<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { BookOpen, Database, FileText, UsersRound } from '@lucide/vue';

import type { EnabledResearcher } from '@/core/api/openalex';
import { compactNumber } from '@/core/utils/openalexIds';

const PAGE_SIZE = 100;

const props = withDefaults(
  defineProps<{
    accent?: 'amber' | 'emerald';
    emptyMessage: string;
    researchers: EnabledResearcher[];
    showDatasetContext?: boolean;
    showEmptyIcon?: boolean;
  }>(),
  {
    accent: 'amber',
    showDatasetContext: false,
    showEmptyIcon: false,
  },
);

const visibleCount = ref(PAGE_SIZE);
const visibleResearchers = computed(() => props.researchers.slice(0, visibleCount.value));

const rowHoverClass = computed(() =>
  props.accent === 'emerald' ? 'hover:bg-emerald-50/20' : 'hover:bg-amber-50/20',
);
const numberClass = computed(() =>
  props.accent === 'emerald' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600',
);
const linkClass = computed(() =>
  props.accent === 'emerald' ? 'hover:text-emerald-600' : 'hover:text-amber-600',
);
const actionClass = computed(() =>
  props.accent === 'emerald'
    ? 'text-emerald-600 focus-visible:ring-emerald-400'
    : 'text-amber-600 focus-visible:ring-amber-400',
);

function formatDatasetList(researcher: EnabledResearcher) {
  const datasets = researcher.datasets || [];
  const firstDataset = datasets.at(0);

  if (!firstDataset) return 'selected datasets';
  if (datasets.length === 1) return firstDataset.title || firstDataset.id;
  return `${firstDataset.title || firstDataset.id} and ${datasets.length - 1} other${datasets.length > 2 ? 's' : ''}`;
}

function sourceWorkLabel(researcher: EnabledResearcher) {
  const first = researcher.source_works?.[0];
  return first?.title || first?.doi || first?.id || 'No citing work title listed';
}

function sourceWorkIcon(type?: string | null) {
  return type === 'book' || type === 'book-chapter' ? BookOpen : FileText;
}

watch(
  () => props.researchers,
  () => {
    visibleCount.value = PAGE_SIZE;
  },
);
</script>

<template>
  <div v-if="researchers.length" class="divide-y divide-gray-100/70">
    <div
      v-for="(researcher, index) in visibleResearchers"
      :key="researcher.openalex_id"
      class="px-4 py-4 sm:px-5"
      :class="rowHoverClass"
    >
      <div class="flex items-start gap-3">
        <div
          class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded"
          :class="numberClass"
        >
          <span class="text-[10px] font-bold">{{ index + 1 }}</span>
        </div>

        <div class="min-w-0 flex-1">
          <RouterLink
            :to="{ name: 'author-openalex', params: { id: researcher.openalex_id } }"
            class="text-[13px] font-semibold text-gray-900 underline-offset-2 hover:underline"
            :class="linkClass"
          >
            {{ researcher.display_name || researcher.raw_author_name || researcher.openalex_id }}
          </RouterLink>
          <div class="mt-1 flex items-center gap-1.5 text-[12px] text-gray-500">
            <component
              :is="sourceWorkIcon(researcher.source_works?.[0]?.type)"
              class="h-3.5 w-3.5"
              aria-hidden="true"
            />
            <span class="truncate">{{ sourceWorkLabel(researcher) }}</span>
            <span
              v-if="researcher.source_works && researcher.source_works.length > 1"
              class="shrink-0 text-gray-400"
            >
              +{{ researcher.source_works.length - 1 }} more
            </span>
          </div>
          <div
            v-if="showDatasetContext"
            class="mt-1 flex items-center gap-1 text-[11px] text-gray-400"
          >
            <Database class="h-3 w-3 shrink-0" aria-hidden="true" />
            <span class="min-w-0">via {{ formatDatasetList(researcher) }}</span>
          </div>
        </div>
      </div>
    </div>

    <div
      v-if="researchers.length > visibleResearchers.length"
      class="flex flex-col items-center gap-1.5 px-4 py-5 text-center sm:px-5"
    >
      <span class="text-[10px] font-medium text-gray-400">
        Showing {{ compactNumber(visibleResearchers.length) }} of
        {{ compactNumber(researchers.length) }}
      </span>
      <div class="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          class="min-h-11 rounded-lg px-2 text-[13px] font-medium underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2"
          :class="actionClass"
          @click="visibleCount += PAGE_SIZE"
        >
          Show {{ PAGE_SIZE }} more
        </button>
        <button
          type="button"
          class="min-h-11 rounded-lg px-2 text-[13px] font-medium text-gray-500 underline-offset-2 hover:text-gray-700 hover:underline focus-visible:outline-none focus-visible:ring-2"
          :class="
            accent === 'emerald' ? 'focus-visible:ring-emerald-400' : 'focus-visible:ring-amber-400'
          "
          @click="visibleCount = researchers.length"
        >
          Show all {{ compactNumber(researchers.length) }}
        </button>
      </div>
    </div>
  </div>

  <div v-else class="py-16 text-center">
    <UsersRound v-if="showEmptyIcon" class="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
    <p class="text-[13px] text-gray-400" :class="showEmptyIcon ? 'mt-4' : ''">
      {{ emptyMessage }}
    </p>
    <slot name="empty-actions" />
  </div>
</template>
