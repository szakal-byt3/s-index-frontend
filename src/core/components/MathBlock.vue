<script setup lang="ts">
import { computed } from 'vue';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const props = defineProps({
  tex: {
    type: String,
    required: true,
  },
  displayMode: {
    type: Boolean,
    default: true,
  },
});

const html = computed(() =>
  katex.renderToString(props.tex, {
    displayMode: props.displayMode,
    throwOnError: false,
  }),
);
</script>

<template>
  <div
    v-if="displayMode"
    class="bg-gray-50/80 rounded-lg px-4 py-5 my-4 overflow-x-auto text-center"
    v-html="html"
  />

  <span v-else v-html="html" />
</template>
