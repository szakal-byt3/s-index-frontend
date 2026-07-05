<script setup>
import { RouterLink } from 'vue-router';

import SIndexIcon from '@/core/components/icons/SIndexIcon.vue';
import GithubIcon from '@/core/components/icons/GithubIcon.vue';
</script>

<template>
  <nav class="z-50 bg-white/90 backdrop-blur-lg sticky top-0 border-b border-gray-200/70">
    <div class="max-w-5xl mx-auto px-6">
      <div class="flex justify-between items-center h-14">
        <RouterLink
          to="/"
          class="flex items-center gap-2.5 hover:opacity-75"
        >
          <SIndexIcon :size="26" />

          <span class="text-[15px] font-bold tracking-tight text-gray-900">
            S-Index
          </span>
        </RouterLink>

        <div class="flex items-center gap-7">
          <RouterLink
            to="/methodology"
            class="text-[13px] font-medium text-gray-500 hover:text-amber-600"
            active-class="text-amber-600"
          >
            Methodology
          </RouterLink>

          <RouterLink
            to="/about"
            class="text-[13px] font-medium text-gray-500 hover:text-amber-600"
            active-class="text-amber-600"
          >
            About
          </RouterLink>

          <a
            href="#"
            class="text-[13px] font-medium text-gray-500 hover:text-amber-600"
            title="Coming soon"
          >
            Publication
          </a>

          <a
            href="https://github.com"
            target="_blank"
            rel="noopener"
            class="text-gray-400 hover:text-gray-700"
            title="View on GitHub"
          >
            <GithubIcon class="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  </nav>
</template>