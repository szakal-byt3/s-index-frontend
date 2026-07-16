<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineOptions({ name: 'SiteFooter' });
</script>

<template>
  <footer class="mt-16 border-t border-gray-100 px-4 py-10 sm:mt-24 sm:px-6">
    <div class="mx-auto flex max-w-5xl flex-col items-center gap-3 text-center">
      <nav class="flex flex-wrap items-center justify-center gap-x-5 gap-y-2" aria-label="Footer">
        <RouterLink
          to="/methodology"
          class="text-[11px] font-medium text-gray-400 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
        >
          Methodology
        </RouterLink>
        <RouterLink
          to="/about"
          class="text-[11px] font-medium text-gray-400 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
        >
          About
        </RouterLink>
        <RouterLink
          :to="{ name: 'release-status' }"
          class="text-[11px] font-medium text-gray-400 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
        >
          Source &amp; preprint
        </RouterLink>
        <a
          href="https://www.nih.gov/challenges/nih-data-sharing-index-s-index-challenge"
          target="_blank"
          rel="noopener noreferrer"
          class="text-[11px] font-medium text-gray-400 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
        >
          NIH S-index Challenge
        </a>
      </nav>

      <p class="text-[11px] leading-relaxed text-gray-400">
        Data from
        <a
          href="https://openalex.org"
          target="_blank"
          rel="noopener noreferrer"
          class="underline decoration-gray-200 underline-offset-2 hover:text-amber-600"
          >OpenAlex</a
        >
      </p>

      <p class="text-[11px] text-gray-300">
        © 2026 Taom Sakal and Luke Sakal · Source code licensed under MIT
      </p>
    </div>
  </footer>
</template>
