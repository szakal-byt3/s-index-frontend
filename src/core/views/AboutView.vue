<script setup>
const emit = defineEmits(['navigate'])
</script>

<template>
  <div class="max-w-2xl mx-auto px-6 py-12">
    <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight mb-6">
      About the S-Index
    </h1>

    <div class="space-y-6 text-[14px] text-gray-600 leading-relaxed">
      <p>
        The S-index answers a single, fundamental question:
        <strong>"How many researchers has your data enabled?"</strong>
        It counts the unique researchers who have produced a scientific output using your shared datasets.
        It is simple, transparent, and resistant to gaming.
      </p>

      <p>
        Data sharing has become a mandate without a reward. The 2023 NIH Data Management and Sharing Policy requires
        researchers to share their data, yet career progression still relies on metrics that measure paper production
        and impact.
      </p>

      <div class="bg-amber-50/50 rounded-xl border border-amber-200/40 p-5">
        <h3 class="text-[13px] font-bold text-gray-900 mb-2">
          Inspired by the NIH Challenge
        </h3>

        <p class="text-[13px] text-gray-600 leading-relaxed">
          The S-index was developed in response to the NIH's call for new metrics that value data sharing alongside
          traditional research outputs. It is designed to complement, not replace, existing metrics.
        </p>
      </div>

      <p>
        By counting researchers enabled rather than the number of datasets published or citations accumulated, the
        S-index directly quantifies what it means to "share useful data."
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">
        Design Principles
      </h2>

      <p>
        <strong>Count people, not things.</strong>
        Researchers enabled is the natural unit to measure sharing.
      </p>

      <p>
        <strong>Aggregate users across all datasets.</strong>
        This prevents gaming through dataset splitting and avoids ambiguity around versioning.
      </p>

      <p>
        <strong>Exclude coauthors at the dataset level.</strong>
        Want a higher S? Make your data so good that strangers can publish with it.
      </p>

      <p>
        <strong>Be simple.</strong>
        Simplicity builds trust. The S-index is not a judge, but a predictable tool designed to inform.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">
        Data Sources
      </h2>

      <p>
        The S-index draws from open scholarly infrastructure, including OpenAlex, DataCite, Crossref, and ORCID.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">
        Hidden Stewards
      </h2>

      <p>
        The S-index identifies "hidden stewards" — researchers who may have modest traditional metrics but whose
        datasets have enabled extensive downstream research. You can explore them on the
        <button
          class="text-amber-600 hover:underline underline-offset-2 font-medium"
          @click="emit('navigate', 'leaderboard', 'stewards')"
        >
          Leaderboard
        </button>.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">
        Open Source
      </h2>

      <p>
        The calculation engine, web interface, and supporting code are open-sourced on GitHub.
      </p>

      <div class="border-t border-gray-200 pt-6 mt-8">
        <p class="text-[13px] text-gray-500">
          For a detailed description of the metric's formal definition and technical implementation, see the
          <RouterLink
            to="/methodology"
            class="text-amber-600 hover:underline underline-offset-2 font-medium"
          >Methodology</RouterLink>
          page.
        </p>
      </div>
    </div>
  </div>
</template>