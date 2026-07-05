<script setup>
defineProps({
  size: {
    type: Number,
    default: 16,
  },
})
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
  >
    <circle
      cx="12"
      cy="12"
      r="11"
      fill="#A6CE39"
    />

    <path
      d="M8.5 7.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"
      fill="white"
    />

    <rect
      x="7.8"
      y="9"
      width="1.4"
      height="8"
      rx="0.5"
      fill="white"
    />

    <path
      d="M12 9h2.5c2.5 0 3.8 1.7 3.8 4s-1.3 4-3.8 4H12V9z"
      fill="none"
      stroke="white"
      stroke-width="1.4"
    />
  </svg>
</template>