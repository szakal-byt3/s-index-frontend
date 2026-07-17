<script setup lang="ts">
import { ref, watch } from 'vue';
import { Menu, Moon, Sun, X } from '@lucide/vue';
import { RouterLink, useRoute } from 'vue-router';

import GithubIcon from '@/core/components/icons/GithubIcon.vue';
import SIndexIcon from '@/core/components/icons/SIndexIcon.vue';
import { useTheme } from '@/core/composables/useTheme';

defineOptions({ name: 'SiteNavbar' });

const route = useRoute();
const mobileMenuOpen = ref(false);
const { theme, toggleTheme } = useTheme();

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  },
);
</script>

<template>
  <nav class="z-50 bg-white sticky top-0 border-b border-gray-200/70">
    <div class="max-w-5xl mx-auto px-4 sm:px-6">
      <div class="flex justify-between items-center h-14">
        <RouterLink
          to="/"
          class="flex items-center gap-2.5 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
        >
          <SIndexIcon :size="26" />

          <span
            class="brand-wordmark text-[15px] font-semibold tracking-[-0.015em] text-gray-900 whitespace-nowrap"
            >S-index</span
          >
        </RouterLink>

        <div class="hidden sm:flex items-center gap-7">
          <RouterLink
            to="/methodology"
            class="text-[13px] font-medium text-gray-500 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
            active-class="text-amber-600"
          >
            Methodology
          </RouterLink>

          <RouterLink
            to="/about"
            class="text-[13px] font-medium text-gray-500 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
            active-class="text-amber-600"
          >
            About
          </RouterLink>

          <RouterLink
            :to="{ name: 'release-status' }"
            class="text-[13px] font-medium text-gray-500 hover:text-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
            active-class="text-amber-600"
          >
            Preprint
          </RouterLink>

          <RouterLink
            :to="{ name: 'release-status' }"
            class="text-gray-400 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
            title="Source and preprint coming soon"
          >
            <GithubIcon class="w-4 h-4" />
          </RouterLink>

          <button
            type="button"
            class="text-gray-400 hover:text-gray-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 rounded-sm"
            :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
            @click="toggleTheme"
          >
            <Sun v-if="theme === 'dark'" class="w-4 h-4" aria-hidden="true" />
            <Moon v-else class="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div class="sm:hidden flex items-center">
          <button
            type="button"
            class="flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            :aria-label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
            @click="toggleTheme"
          >
            <Sun v-if="theme === 'dark'" class="h-5 w-5" aria-hidden="true" />
            <Moon v-else class="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            class="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            :aria-expanded="mobileMenuOpen"
            aria-controls="mobile-navigation"
            :aria-label="mobileMenuOpen ? 'Close navigation' : 'Open navigation'"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <X v-if="mobileMenuOpen" class="h-5 w-5" aria-hidden="true" />
            <Menu v-else class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Transition name="nav-menu">
        <div
          v-if="mobileMenuOpen"
          id="mobile-navigation"
          class="sm:hidden border-t border-gray-100 py-2"
        >
          <RouterLink
            to="/methodology"
            class="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
            active-class="bg-amber-50 text-amber-700"
          >
            Methodology
          </RouterLink>
          <RouterLink
            to="/about"
            class="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
            active-class="bg-amber-50 text-amber-700"
          >
            About
          </RouterLink>
          <RouterLink
            :to="{ name: 'release-status' }"
            class="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400"
            active-class="bg-amber-50 text-amber-700"
          >
            <GithubIcon class="h-4 w-4" aria-hidden="true" />
            Source &amp; preprint
          </RouterLink>
        </div>
      </Transition>
    </div>
  </nav>
</template>

<style scoped>
.nav-menu-enter-active,
.nav-menu-leave-active {
  transition:
    opacity 160ms ease,
    transform 160ms ease;
}

.nav-menu-enter-from,
.nav-menu-leave-to {
  opacity: 0;
  transform: translateY(-0.35rem);
}
</style>
