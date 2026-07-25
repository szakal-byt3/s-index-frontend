<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { Award, Database, Dice5, Sparkles, Trophy } from '@lucide/vue';

import SearchBar from '@/core/components/SearchBar.vue';
import ApiRateLimitNotice from '@/core/components/ApiRateLimitNotice.vue';
import ExplainerVideo from '@/core/components/ExplainerVideo.vue';
import SIndexIcon from '@/core/components/icons/SIndexIcon.vue';
import {
  formatApiError,
  getRandomAuthor,
  getRandomDataset,
  isOpenAlexRateLimitError,
} from '@/core/api/openalex';

const router = useRouter();
const randomLoading = ref<'author' | 'dataset' | null>(null);
const randomError = ref('');
const randomRateLimited = ref(false);

async function openRandomAuthor() {
  randomLoading.value = 'author';
  randomError.value = '';
  randomRateLimited.value = false;
  try {
    const author = await getRandomAuthor();
    await router.push({ name: 'author-openalex', params: { id: author.openalex_id } });
  } catch (error) {
    randomRateLimited.value = isOpenAlexRateLimitError(error);
    randomError.value = formatApiError(error, 'Could not load a random researcher.');
  } finally {
    randomLoading.value = null;
  }
}

async function openRandomDataset() {
  randomLoading.value = 'dataset';
  randomError.value = '';
  randomRateLimited.value = false;
  try {
    const dataset = await getRandomDataset();
    await router.push({ name: 'dataset-detail', params: { id: dataset.id } });
  } catch (error) {
    randomRateLimited.value = isOpenAlexRateLimitError(error);
    randomError.value = formatApiError(error, 'Could not load a random dataset.');
  } finally {
    randomLoading.value = null;
  }
}
</script>

<template>
  <div>
    <header class="relative isolate px-4 pt-12 pb-6 text-center hero-glow sm:px-6 sm:pt-20 sm:pb-8">
      <div class="bg-grid-fade absolute inset-0 -z-10" aria-hidden="true" />
      <div class="flex justify-center mb-6 sm:mb-9">
        <div class="inline-flex flex-col items-center" aria-label="S-index">
          <SIndexIcon :size="84" class-name="sm:h-[96px] sm:w-[96px]" />
          <span
            class="brand-wordmark mt-2 text-[29px] font-semibold leading-none tracking-[-0.015em] text-[#ffb724] sm:text-[32px]"
          >
            S-index
          </span>
        </div>
      </div>

      <h1
        class="text-3xl sm:text-[44px] font-extrabold tracking-tight text-gray-900 leading-[1.12] max-w-2xl mx-auto"
      >
        How many researchers has
        <br class="hidden sm:block" />
        your data <span class="text-amber-500">enabled</span>?
      </h1>

      <p
        class="mt-4 text-[15px] text-gray-500 max-w-md mx-auto leading-relaxed sm:mt-6 sm:text-[17px]"
      >
        The S-index measures how many researchers have used your data to create scientific work.
      </p>
    </header>

    <div class="w-full max-w-lg mx-auto px-4 pt-1 pb-8 sm:px-6">
      <SearchBar button-label="Search" />

      <div
        class="mt-5 grid grid-cols-2 gap-1 sm:mt-7 sm:flex sm:items-center sm:justify-center sm:gap-3 sm:whitespace-nowrap"
      >
        <RouterLink
          :to="{ name: 'leaderboard', query: { tab: 'stewards' } }"
          class="flex min-h-11 items-center justify-center gap-1 rounded-lg px-1 text-[12px] font-medium text-gray-500 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:min-h-0 sm:p-0 sm:text-gray-400 sm:hover:bg-transparent sm:hover:text-amber-600"
        >
          <Sparkles class="w-3.5 h-3.5" aria-hidden="true" />
          Hidden Stewards
        </RouterLink>

        <span class="hidden text-gray-200 select-none sm:block">·</span>

        <RouterLink
          :to="{ name: 'leaderboard' }"
          class="flex min-h-11 items-center justify-center gap-1 rounded-lg px-1 text-[12px] font-medium text-gray-500 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:min-h-0 sm:p-0 sm:text-gray-400 sm:hover:bg-transparent sm:hover:text-amber-600"
        >
          <Trophy class="w-3.5 h-3.5" aria-hidden="true" />
          Leaderboards
        </RouterLink>

        <span class="hidden text-gray-200 select-none sm:block">·</span>

        <button
          class="flex min-h-11 items-center justify-center gap-1 rounded-lg px-1 text-[12px] font-medium text-gray-500 hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-50 sm:min-h-0 sm:p-0 sm:text-gray-400 sm:hover:bg-transparent sm:hover:text-amber-600"
          :disabled="randomLoading !== null"
          @click="openRandomAuthor"
        >
          <Dice5 class="w-3.5 h-3.5" aria-hidden="true" />
          {{ randomLoading === 'author' ? 'Loading...' : 'Random Researcher' }}
        </button>

        <span class="hidden text-gray-200 select-none sm:block">·</span>

        <button
          class="flex min-h-11 items-center justify-center gap-1 rounded-lg px-1 text-[12px] font-medium text-gray-500 hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:opacity-50 sm:min-h-0 sm:p-0 sm:text-gray-400 sm:hover:bg-transparent sm:hover:text-emerald-600"
          :disabled="randomLoading !== null"
          @click="openRandomDataset"
        >
          <Database class="w-3.5 h-3.5" aria-hidden="true" />
          {{ randomLoading === 'dataset' ? 'Loading...' : 'Random Dataset' }}
        </button>
      </div>

      <ApiRateLimitNotice v-if="randomRateLimited" compact class="mt-4" />
      <p v-else-if="randomError" class="mt-4 text-center text-[12px] text-red-500">
        {{ randomError }}
      </p>
    </div>

    <div class="flex justify-center px-4 sm:px-6">
      <a
        href="https://www.linkedin.com/posts/chiangmf_can-we-develop-the-best-metrics-to-measure-activity-7485466949792116736-HEpY/"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex items-center gap-1.5 rounded-full border border-amber-200/70 bg-amber-50/70 px-3 py-1 text-[11px] font-semibold text-amber-700 transition-colors hover:border-amber-300/80 hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-4 sm:text-[12px]"
      >
        <Award class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        NIH S-index Challenge · Honorable Mention
      </a>
    </div>

    <section class="max-w-xl mx-auto px-4 pt-8 pb-8 sm:px-6 sm:pt-10">
      <div class="text-center">
        <h2 class="text-lg font-bold text-gray-900 mb-4">Why the S-index?</h2>

        <p class="text-[14px] text-gray-500 leading-relaxed">
          Traditional career metrics like citation count or h-index often overlook those who spend
          months cleaning, documenting, and sharing datasets. The S-index was created so that those
          who share useful data finally receive the recognition they deserve.
        </p>

        <p class="mt-4 text-[14px] text-gray-500 leading-relaxed">
          This site and metric began with the
          <a
            href="https://www.nih.gov/challenges/nih-data-sharing-index-s-index-challenge"
            target="_blank"
            rel="noopener noreferrer"
            class="underline decoration-gray-300 underline-offset-2 hover:text-amber-700"
          >
            NIH Data Sharing Index Challenge</a
          >, where the metric was selected as the
          <a
            href="https://www.linkedin.com/posts/chiangmf_can-we-develop-the-best-metrics-to-measure-activity-7485466949792116736-HEpY/"
            target="_blank"
            rel="noopener noreferrer"
            class="underline decoration-gray-300 underline-offset-2 hover:text-amber-700"
          >
            Honorable Mention</a
          >. Each of the winning metrics in the challenge took a unique and complementary approach.
          Please check them out
          <RouterLink
            :to="{ name: 'about', hash: '#challenge-winners' }"
            class="underline decoration-gray-300 underline-offset-2 hover:text-amber-700"
            >here</RouterLink
          >!
        </p>

        <p
          class="mt-6 rounded-xl border border-amber-200/50 bg-amber-50/40 px-4 py-3 text-[12px] leading-relaxed text-amber-900/70"
        >
          <span class="font-semibold">Note:</span> This is a proof-of-concept prototype. There may
          be some rough edges; calculations may be slow, and some S-index values may be inaccurate
          because of errors in upstream metadata. Please double-check all information before relying
          on it.
        </p>
      </div>
    </section>

    <section class="max-w-2xl mx-auto px-4 pb-16 sm:px-6 sm:pb-24">
      <div class="border-t border-gray-200/60 pt-10">
        <div class="grid gap-8 sm:grid-cols-2 sm:gap-12">
          <div>
            <h3 class="text-[14px] font-semibold text-gray-900 mb-2">
              What counts as a scientific work?
            </h3>

            <p class="text-[14px] text-gray-500 leading-relaxed">
              Articles, preprints, books, book chapters, dissertations, reviews, letters, and
              reports. A dataset also counts when it is directly used to create one of those works.
            </p>
          </div>

          <div>
            <h3 class="text-[14px] font-semibold text-gray-900 mb-2">Who's excluded?</h3>

            <p class="text-[14px] text-gray-500 leading-relaxed">
              Coauthors of each dataset are excluded from that specific dataset's S-index
              contribution. Each researcher is counted only once across all of your datasets.
            </p>
          </div>
        </div>
      </div>
    </section>

    <ExplainerVideo />
  </div>
</template>
