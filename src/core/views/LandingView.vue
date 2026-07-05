<script setup>
import { ref } from 'vue';

import SIndexIcon from '@/core/components/icons/SIndexIcon.vue';
import {
  Search,
  Database,
  Sparkles,
  Trophy,
  Dice5
} from '@lucide/vue';

const emit = defineEmits(['calculate', 'navigate']);

const query = ref('');
const loading = ref(false);

function handleSubmit() {
  if (!query.value.trim() || loading.value) return;

  loading.value = true;

  setTimeout(() => {
    loading.value = false
    emit('calculate', query.value.trim())
  }, 1200);
}
</script>

<template>
  <div class="max-w-3xl mx-auto px-6 py-12">
    <header class="px-6 pt-20 pb-8 text-center hero-glow">
      <div class="flex justify-center mb-10">
        <SIndexIcon :size="68" />
      </div>

      <h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight text-gray-900 leading-[1.1] max-w-2xl mx-auto">
        How many researchers has
        <br class="hidden sm:block" />
        your data <span class="text-amber-500">enabled</span>?
      </h1>

      <p class="mt-6 text-[17px] text-gray-500 max-w-md mx-auto leading-relaxed">
        The S-index counts the unique researchers who have produced scientific output using your shared datasets.
      </p>
    </header>

    <div class="w-full max-w-lg mx-auto px-6 pt-1 pb-8">
      <form @submit.prevent="handleSubmit">
        <div class="flex items-center gap-2 p-1.5 bg-white rounded-xl border border-gray-300/80 shadow-sm shadow-gray-200/50 focus-within:border-amber-400 focus-within:shadow-lg focus-within:shadow-amber-500/8 transition-all duration-200">
          <div class="pl-3 text-gray-400">
            <Search class="w-5 h-5" />
          </div>

          <input
            v-model="query"
            type="text"
            placeholder="Name, ORCID, or OpenAlex ID"
            class="flex-1 bg-transparent text-[15px] py-3 text-gray-900 placeholder:text-gray-400"
          />

          <button
            type="submit"
            :disabled="loading || !query.trim()"
            class="badge-gradient text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:shadow-md hover:shadow-amber-500/20 disabled:opacity-40 disabled:shadow-none disabled:cursor-not-allowed flex items-center gap-2 shrink-0"
          >
            <div
              v-if="loading"
              class="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
            />
            <span v-else>Calculate</span>
          </button>
        </div>
      </form>

      <div class="flex justify-center items-center gap-3 mt-7 whitespace-nowrap">
        <button
          class="text-[11px] text-gray-400 hover:text-amber-600 flex items-center gap-1 font-medium"
          @click="emit('navigate', 'leaderboard', 'stewards')"
        >
          <Sparkles class="w-3.5 h-3.5" />
          Hidden Stewards
        </button>

        <span class="text-gray-200 select-none">·</span>

        <button
          class="text-[11px] text-gray-400 hover:text-amber-600 flex items-center gap-1 font-medium"
          @click="emit('navigate', 'leaderboard')"
        >
          <Trophy class="w-3.5 h-3.5" />
          Leaderboards
        </button>

        <span class="text-gray-200 select-none">·</span>

        <button
          class="text-[11px] text-gray-400 hover:text-amber-600 flex items-center gap-1 font-medium"
          @click="emit('calculate', 'Charles Darwin')"
        >
          <Dice5 class="w-3.5 h-3.5" />
          Random Researcher
        </button>

        <span class="text-gray-200 select-none">·</span>

        <button
          class="text-[11px] text-gray-400 hover:text-emerald-600 flex items-center gap-1 font-medium"
          @click="emit('navigate', 'dataset', 'ds-1')"
        >
          <Database class="w-3.5 h-3.5" />
          Random Dataset
        </button>
      </div>
    </div>

    <section class="max-w-xl mx-auto px-6 pt-10 pb-8">
      <div class="text-center">
        <h2 class="text-lg font-bold text-gray-900 mb-3">
          Why the S-index?
        </h2>

        <p class="text-[13px] text-gray-500 leading-relaxed">
          Traditional career metrics like citation count or h-index often overlook those who spend months cleaning,
          documenting, and sharing datasets. The S-index was created so that those who share useful data finally receive
          the recognition they deserve.
        </p>
      </div>
    </section>

    <section class="max-w-2xl mx-auto px-6 pb-24">
      <div class="border-t border-gray-200/60 pt-10">
        <div class="grid sm:grid-cols-2 gap-12">
          <div>
            <h3 class="text-[13px] font-semibold text-gray-900 mb-2">
              What counts as a scientific output?
            </h3>

            <p class="text-[13px] text-gray-500 leading-relaxed">
              Articles, preprints, books, chapters, dissertations, reviews, letters, and reports. Datasets that directly
              enable one of these also count.
            </p>
          </div>

          <div>
            <h3 class="text-[13px] font-semibold text-gray-900 mb-2">
              Who's excluded?
            </h3>

            <p class="text-[13px] text-gray-500 leading-relaxed">
              Coauthors on each dataset are excluded from that dataset's contribution. Each researcher is counted once,
              no matter how many datasets they use.
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>