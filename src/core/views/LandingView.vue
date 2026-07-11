<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Database, Dice5, Sparkles, Trophy } from '@lucide/vue';

import SearchBar from '@/core/components/SearchBar.vue';
import SIndexIcon from '@/core/components/icons/SIndexIcon.vue';
import { formatApiError, getRandomAuthor, getRandomDataset } from '@/core/api/openalex';

const router = useRouter();
const randomLoading = ref<'author' | 'dataset' | null>(null);
const randomError = ref('');

async function openRandomAuthor() {
  randomLoading.value = 'author';
  randomError.value = '';
  try {
    const author = await getRandomAuthor();
    await router.push({ name: 'author-openalex', params: { id: author.openalex_id } });
  } catch (error) {
    randomError.value = formatApiError(error, 'Could not load a random researcher.');
  } finally {
    randomLoading.value = null;
  }
}

async function openRandomDataset() {
  randomLoading.value = 'dataset';
  randomError.value = '';
  try {
    const dataset = await getRandomDataset();
    await router.push({ name: 'dataset-detail', params: { id: dataset.id } });
  } catch (error) {
    randomError.value = formatApiError(error, 'Could not load a random dataset.');
  } finally {
    randomLoading.value = null;
  }
}
</script>

<template>
  <div>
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
      <SearchBar button-label="Search" />

      <div class="flex justify-center items-center gap-3 mt-7 whitespace-nowrap">
        <RouterLink
          :to="{ name: 'leaderboard', query: { tab: 'stewards' } }"
          class="text-[11px] text-gray-400 hover:text-amber-600 flex items-center gap-1 font-medium"
        >
          <Sparkles class="w-3.5 h-3.5" aria-hidden="true" />
          Hidden Stewards
        </RouterLink>

        <span class="text-gray-200 select-none">·</span>

        <RouterLink
          :to="{ name: 'leaderboard' }"
          class="text-[11px] text-gray-400 hover:text-amber-600 flex items-center gap-1 font-medium"
        >
          <Trophy class="w-3.5 h-3.5" aria-hidden="true" />
          Leaderboards
        </RouterLink>

        <span class="text-gray-200 select-none">·</span>

        <button
          class="text-[11px] text-gray-400 hover:text-amber-600 flex items-center gap-1 font-medium disabled:opacity-50"
          :disabled="randomLoading !== null"
          @click="openRandomAuthor"
        >
          <Dice5 class="w-3.5 h-3.5" aria-hidden="true" />
          {{ randomLoading === 'author' ? 'Loading...' : 'Random Researcher' }}
        </button>

        <span class="text-gray-200 select-none">·</span>

        <button
          class="text-[11px] text-gray-400 hover:text-emerald-600 flex items-center gap-1 font-medium disabled:opacity-50"
          :disabled="randomLoading !== null"
          @click="openRandomDataset"
        >
          <Database class="w-3.5 h-3.5" aria-hidden="true" />
          {{ randomLoading === 'dataset' ? 'Loading...' : 'Random Dataset' }}
        </button>
      </div>

      <p v-if="randomError" class="mt-4 text-center text-[12px] text-red-500">
        {{ randomError }}
      </p>
    </div>

    <section class="max-w-xl mx-auto px-6 pt-10 pb-8">
      <div class="text-center">
        <h2 class="text-lg font-bold text-gray-900 mb-3">Why the S-index?</h2>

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
            <h3 class="text-[13px] font-semibold text-gray-900 mb-2">What counts as a scientific output?</h3>

            <p class="text-[13px] text-gray-500 leading-relaxed">
              Articles, preprints, books, chapters, dissertations, reviews, letters, and reports. Datasets that directly
              enable one of these also count.
            </p>
          </div>

          <div>
            <h3 class="text-[13px] font-semibold text-gray-900 mb-2">Who's excluded?</h3>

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
