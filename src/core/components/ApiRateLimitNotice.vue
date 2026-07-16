<script setup lang="ts">
import { OPENALEX_RATE_LIMIT_MESSAGE } from '@/core/api/openalex';

defineOptions({ name: 'ApiRateLimitNotice' });

withDefaults(
  defineProps<{
    compact?: boolean;
  }>(),
  {
    compact: false,
  },
);
</script>

<template>
  <div
    role="alert"
    aria-live="polite"
    class="border border-amber-200/80 bg-amber-50/60 text-amber-950"
    :class="
      compact
        ? 'rounded-xl px-4 py-4 text-left'
        : 'rounded-xl px-6 py-8 text-center shadow-sm sm:px-10'
    "
  >
    <div
      class="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-sm font-bold text-amber-700"
      aria-hidden="true"
    >
      !
    </div>
    <h2 class="mt-3 text-[15px] font-bold text-gray-900">OpenAlex rate limit reached</h2>
    <p
      class="mt-2 text-[13px] leading-relaxed text-gray-600"
      :class="compact ? '' : 'mx-auto max-w-xl'"
    >
      {{ OPENALEX_RATE_LIMIT_MESSAGE }}
    </p>
  </div>
</template>
