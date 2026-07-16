<script setup lang="ts">
defineProps({
  size: {
    type: Number,
    default: 36,
  },
  className: {
    type: String,
    default: '',
  },
});
</script>

<template>
  <img
    src="/favicon.svg"
    alt=""
    aria-hidden="true"
    :width="size"
    :height="size"
    :class="className"
  />
</template>
