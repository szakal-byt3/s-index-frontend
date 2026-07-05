<script setup>
defineProps({
  size: {
    type: Number,
    default: 36
  },
  className: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 40 40"
    fill="none"
    :class="className"
  >
    <circle cx="20" cy="20" r="18" stroke="#f59e0b" stroke-width="1.2" opacity="0.2" />
    <circle cx="20" cy="20" r="12" stroke="#f59e0b" stroke-width="1.5" opacity="0.4" />

    <circle cx="20" cy="20" r="5.5" fill="#f59e0b" />

    <circle cx="20" cy="2" r="2.4" fill="#f59e0b" opacity="0.65" />
    <circle cx="35.6" cy="11" r="2.4" fill="#f59e0b" opacity="0.65" />
    <circle cx="35.6" cy="29" r="2.4" fill="#f59e0b" opacity="0.65" />
    <circle cx="20" cy="38" r="2.4" fill="#f59e0b" opacity="0.65" />
    <circle cx="4.4" cy="29" r="2.4" fill="#f59e0b" opacity="0.65" />
    <circle cx="4.4" cy="11" r="2.4" fill="#f59e0b" opacity="0.65" />
  </svg>
</template>