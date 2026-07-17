<script setup lang="ts">
import { SearchX } from '@lucide/vue';

import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';
</script>

<template>
  <SearchPageLayout>
    <section
      class="rounded-xl border border-gray-200/80 bg-white px-6 py-12 text-center shadow-sm sm:px-10"
    >
      <SearchX class="mx-auto h-10 w-10 text-gray-300" aria-hidden="true" />
      <p class="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-600">404 error</p>
      <h1 class="mt-2 text-xl font-extrabold tracking-tight text-gray-900">Page not found</h1>
      <p class="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-gray-500">
        The page may have moved, or the address may be incorrect. You can search above or return to
        the homepage.
      </p>
      <RouterLink
        :to="{ name: 'home' }"
        class="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber-500 px-5 text-[13px] font-semibold text-white hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2"
      >
        Return home
      </RouterLink>
    </section>
  </SearchPageLayout>
</template>
