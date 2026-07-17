<script setup lang="ts">
import { ref } from 'vue';

const props = withDefaults(
  defineProps<{
    types: string[];
    selectedTypes: string[];
    accent?: 'amber' | 'emerald';
    label?: string;
    defaultExpanded?: boolean;
  }>(),
  {
    accent: 'amber',
    label: 'Filters',
    defaultExpanded: true,
  },
);

const emit = defineEmits<{
  toggle: [type: string];
  selectAll: [];
  clear: [];
}>();

const expanded = ref(props.defaultExpanded);

function labelType(type: string) {
  return type
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
</script>

<template>
  <div
    v-if="types.length"
    class="mt-3 rounded-lg border border-gray-200/70 bg-white/60 px-3.5 py-2.5"
  >
    <button
      type="button"
      class="flex w-full items-center justify-between gap-3 text-left"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
    >
      <span class="flex items-center gap-2">
        <span class="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">
          {{ label }}
        </span>
        <span class="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
          {{ selectedTypes.length }}/{{ types.length }} publication types
        </span>
      </span>

      <svg
        class="h-3.5 w-3.5 shrink-0 text-gray-400 transition-transform duration-200"
        :class="expanded ? 'rotate-180' : ''"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>

    <div v-show="expanded" class="pt-2.5">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label
          v-for="type in types"
          :key="type"
          class="flex cursor-pointer select-none items-center gap-1.5"
        >
          <input
            type="checkbox"
            :checked="selectedTypes.includes(type)"
            class="green-check h-3.5 w-3.5 rounded"
            @change="emit('toggle', type)"
          />

          <span
            class="text-[12px] font-medium"
            :class="selectedTypes.includes(type) ? 'text-gray-700' : 'text-gray-400'"
          >
            {{ labelType(type) }}
          </span>
        </label>
      </div>

      <div class="mt-2.5 flex items-center gap-3">
        <button
          v-if="selectedTypes.length !== types.length"
          type="button"
          class="text-[11px] font-semibold hover:underline underline-offset-2"
          :class="accent === 'emerald' ? 'text-emerald-600' : 'text-amber-600'"
          @click="emit('selectAll')"
        >
          Select all
        </button>

        <button
          v-if="selectedTypes.length"
          type="button"
          class="text-[11px] font-semibold text-gray-400 hover:text-gray-600 hover:underline underline-offset-2"
          @click="emit('clear')"
        >
          Clear all
        </button>
      </div>
    </div>
  </div>
</template>
