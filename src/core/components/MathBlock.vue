<script setup lang="ts">
import { computed } from 'vue';
import katex from 'katex';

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
    output: 'mathml',
    throwOnError: false,
  }),
);
</script>

<template>
  <div
    v-if="displayMode"
    class="math-block bg-gray-50/80 rounded-lg px-4 py-5 my-4 overflow-x-auto text-center"
    v-html="html"
  />

  <span v-else class="math-inline" v-html="html" />
</template>
