<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Database, Sparkles, TrendingUp, Trophy, UsersRound } from '@lucide/vue';

import SearchPageLayout from '@/core/layouts/SearchPageLayout.vue';

const route = useRoute();
const tab = ref(String(route.query.tab || 'researchers'));
const domain = ref('All Domains');

const domains = ['All Domains', 'Life Sciences', 'Physical Sciences', 'Health Sciences', 'Social Sciences'];

const researchers = [
  { name: 'Jonas Salk', s: 1247, h: 45, domain: 'Health Sciences', institution: 'University of Pittsburgh', id: 'A5023888391' },
  { name: 'Rosalind Franklin', s: 892, h: 18, domain: 'Physical Sciences', institution: "King's College London", id: 'A5040613430' },
  { name: 'Barbara McClintock', s: 634, h: 32, domain: 'Life Sciences', institution: 'Cold Spring Harbor Laboratory', id: 'A5023512994' },
  { name: 'Marie Curie', s: 487, h: 52, domain: 'Physical Sciences', institution: 'Sorbonne University', id: 'A5071629816' },
];

const datasets = [
  { title: 'Human Genome Reference Sequence (GRCh38)', s: 12847, domain: 'Life Sciences', doi: '10.1234/hg38', id: 'W2741809807' },
  { title: 'MNIST Handwritten Digits Database', s: 8923, domain: 'Physical Sciences', doi: '10.1234/mnist', id: 'W2103485033' },
  { title: 'GenBank Nucleotide Sequence Database', s: 6412, domain: 'Life Sciences', doi: '10.1234/genbank', id: 'W2169019170' },
];

const stewards = [
  { name: 'Margaret Oakley Dayhoff', s: 406, h: 1, domain: 'Life Sciences', institution: 'Georgetown University', note: 'Pioneer of bioinformatics databases', id: 'A5009706081' },
  { name: 'Ruth Hubbard', s: 141, h: 2, domain: 'Life Sciences', institution: 'Harvard University', note: 'Extensive biochemistry datasets', id: 'A5032113471' },
  { name: 'Eunice Newton Foote', s: 87, h: 1, domain: 'Physical Sciences', institution: 'Independent Researcher', note: 'Early climate measurement records', id: 'A5048730435' },
];

const risingResearchers = [
  { name: 'Elena Rodriguez', s: 47, growth: '+340%', monthsActive: 8, domain: 'Life Sciences', institution: 'Stanford University', id: 'A5012345678' },
  { name: 'Amir Patel', s: 38, growth: '+280%', monthsActive: 11, domain: 'Health Sciences', institution: 'Johns Hopkins University', id: 'A5023456789' },
];

const risingDatasets = [
  { title: 'Single-Cell RNA Atlas of Human Development', s: 89, growth: '+420%', monthsActive: 7, domain: 'Life Sciences', doi: '10.1234/scrna-dev', id: 'W3012345678' },
  { title: 'Global COVID-19 Variant Surveillance Database', s: 76, growth: '+350%', monthsActive: 10, domain: 'Health Sciences', doi: '10.1234/covid-var', id: 'W3023456789' },
];

const tabs = [
  { id: 'researchers', label: 'Top Scientists', icon: UsersRound, color: 'amber' },
  { id: 'datasets', label: 'Top Datasets', icon: Database, color: 'emerald' },
  { id: 'stewards', label: 'Hidden Stewards', icon: Sparkles, color: 'amber' },
  { id: 'risingSci', label: 'Rising Scientists', icon: TrendingUp, color: 'amber' },
  { id: 'risingDs', label: 'Rising Datasets', icon: TrendingUp, color: 'emerald' },
];

const filteredResearchers = computed(() => domain.value === 'All Domains' ? researchers : researchers.filter((item) => item.domain === domain.value));
const filteredDatasets = computed(() => domain.value === 'All Domains' ? datasets : datasets.filter((item) => item.domain === domain.value));
const filteredStewards = computed(() => domain.value === 'All Domains' ? stewards : stewards.filter((item) => item.domain === domain.value));
const filteredRisingResearchers = computed(() => domain.value === 'All Domains' ? risingResearchers : risingResearchers.filter((item) => item.domain === domain.value));
const filteredRisingDatasets = computed(() => domain.value === 'All Domains' ? risingDatasets : risingDatasets.filter((item) => item.domain === domain.value));

function activeTabClass(id: string, color: string) {
  if (tab.value !== id) return 'text-gray-400 hover:text-gray-600 hover:bg-gray-50';
  return color === 'emerald' ? 'bg-emerald-50 text-emerald-700 shadow-sm' : 'bg-amber-50 text-amber-700 shadow-sm';
}

watch(() => route.query.tab, (value: any) => {
  if (typeof value === 'string') tab.value = value;
});
</script>

<template>
  <SearchPageLayout>
    <div class="text-center mb-8">
      <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Leaderboard</h1>
      <p class="text-[14px] text-gray-500 mt-2">
        Temporary mock rankings until the project has enough indexed data to rank globally.
      </p>
    </div>

    <div class="flex justify-center gap-1 mb-6 flex-wrap">
      <button
        v-for="item in tabs"
        :key="item.id"
        class="flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12px] font-semibold transition-all"
        :class="activeTabClass(item.id, item.color)"
        @click="tab = item.id"
      >
        <component :is="item.icon" class="w-3.5 h-3.5" />
        {{ item.label }}
      </button>
    </div>

    <div class="flex items-center justify-between mb-4">
      <select v-model="domain" class="text-[12px] text-gray-600 bg-white border border-gray-200 rounded-lg px-3 py-1.5 font-medium focus:outline-none focus:border-amber-400">
        <option v-for="item in domains" :key="item" :value="item">{{ item }}</option>
      </select>

      <span class="text-[11px] text-gray-400 font-medium">Mock data</span>
    </div>

    <div class="bg-white rounded-xl border border-gray-200/80 overflow-hidden shadow-sm shadow-gray-100/30">
      <template v-if="tab === 'researchers'">
        <RouterLink
          v-for="(researcher, index) in filteredResearchers"
          :key="researcher.name"
          :to="{ name: 'author-openalex', params: { id: researcher.id } }"
          class="w-full px-5 py-3.5 hover:bg-amber-50/20 flex items-center gap-4 text-left border-b border-gray-100/70 last:border-0"
        >
          <div class="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
            <span class="text-[11px] font-bold text-amber-600">{{ (index as number) + 1 }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-baseline gap-2 flex-wrap">
              <span class="text-[13px] font-semibold text-gray-900">{{ researcher.name }}</span>
              <span class="text-[11px] text-gray-400">{{ researcher.institution }}</span>
            </div>
            <span class="text-[11px] text-gray-400">{{ researcher.domain }}</span>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[16px] font-extrabold text-amber-600">{{ researcher.s.toLocaleString() }}</div>
            <div class="text-[9px] text-gray-400 font-medium">h-index: {{ researcher.h }}</div>
          </div>
        </RouterLink>
      </template>

      <template v-else-if="tab === 'datasets'">
        <RouterLink
          v-for="(dataset, index) in filteredDatasets"
          :key="dataset.title"
          :to="{ name: 'dataset-detail', params: { id: dataset.id } }"
          class="w-full px-5 py-3.5 hover:bg-emerald-50/20 flex items-center gap-4 text-left border-b border-gray-100/70 last:border-0"
        >
          <div class="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
            <span class="text-[11px] font-bold text-emerald-600">{{ (index as number) + 1 }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-[13px] font-semibold text-gray-900">{{ dataset.title }}</div>
            <div class="text-[10px] text-gray-400 font-mono mt-0.5">{{ dataset.doi }}</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[16px] font-extrabold text-emerald-600">{{ dataset.s.toLocaleString() }}</div>
            <div class="text-[9px] text-gray-400 font-medium">unique users</div>
          </div>
        </RouterLink>
      </template>

      <template v-else-if="tab === 'stewards'">
        <div class="px-5 py-3 bg-amber-50/30 border-b border-amber-100/50">
          <p class="text-[12px] text-gray-600 leading-relaxed">
            <strong>Hidden stewards</strong> are researchers with high S-indices but modest traditional metrics.
          </p>
        </div>
        <RouterLink
          v-for="steward in filteredStewards"
          :key="steward.name"
          :to="{ name: 'author-openalex', params: { id: steward.id } }"
          class="w-full px-5 py-3.5 hover:bg-amber-50/20 flex items-center gap-4 text-left border-b border-gray-100/70 last:border-0"
        >
          <Sparkles class="w-8 h-8 p-2 rounded-lg bg-amber-50 text-amber-600 shrink-0" />
          <div class="flex-1 min-w-0">
            <span class="text-[13px] font-semibold text-gray-900">{{ steward.name }}</span>
            <div class="text-[11px] text-gray-400">{{ steward.note }}</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[16px] font-extrabold text-amber-600">{{ steward.s.toLocaleString() }}</div>
            <div class="text-[9px] text-gray-400 font-medium">h-index: {{ steward.h }}</div>
          </div>
        </RouterLink>
      </template>

      <template v-else-if="tab === 'risingSci'">
        <RouterLink
          v-for="researcher in filteredRisingResearchers"
          :key="researcher.name"
          :to="{ name: 'author-openalex', params: { id: researcher.id } }"
          class="w-full px-5 py-3.5 hover:bg-amber-50/20 flex items-center gap-4 text-left border-b border-gray-100/70 last:border-0"
        >
          <TrendingUp class="w-8 h-8 p-2 rounded-lg bg-amber-50 text-amber-600 shrink-0" />
          <div class="flex-1 min-w-0">
            <span class="text-[13px] font-semibold text-gray-900">{{ researcher.name }}</span>
            <div class="text-[11px] text-gray-400">{{ researcher.institution }} · {{ researcher.monthsActive }}mo active</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[16px] font-extrabold text-amber-600">{{ researcher.s }}</div>
            <div class="text-[10px] font-bold text-amber-500">{{ researcher.growth }}</div>
          </div>
        </RouterLink>
      </template>

      <template v-else>
        <RouterLink
          v-for="dataset in filteredRisingDatasets"
          :key="dataset.title"
          :to="{ name: 'dataset-detail', params: { id: dataset.id } }"
          class="w-full px-5 py-3.5 hover:bg-emerald-50/20 flex items-center gap-4 text-left border-b border-gray-100/70 last:border-0"
        >
          <TrendingUp class="w-8 h-8 p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0" />
          <div class="flex-1 min-w-0">
            <span class="text-[13px] font-semibold text-gray-900">{{ dataset.title }}</span>
            <div class="text-[11px] text-gray-400">{{ dataset.doi }} · {{ dataset.monthsActive }}mo old</div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[16px] font-extrabold text-emerald-600">{{ dataset.s }}</div>
            <div class="text-[10px] font-bold text-emerald-500">{{ dataset.growth }}</div>
          </div>
        </RouterLink>
      </template>
    </div>

    <p class="mt-5 text-center text-[10px] text-gray-400">
      This page visualizes potential future features and should not be interpreted as live global rankings.
    </p>
  </SearchPageLayout>
</template>
