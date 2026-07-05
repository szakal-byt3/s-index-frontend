<script setup>
import { ExternalLink } from '@lucide/vue';
import MathBlock from '@/core/components/MathBlock.vue';

const emit = defineEmits(['navigate']);
</script>

<template>
  <div class="max-w-2xl mx-auto px-6 py-12">
    <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight mb-6">
      Methodology
    </h1>

    <div class="space-y-6 text-[14px] text-gray-600 leading-relaxed">
      <div class="bg-gray-50 rounded-xl border border-gray-200/60 p-5">
        <h3 class="text-[13px] font-bold text-gray-900 mb-2">
          Publications
        </h3>

        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <ExternalLink class="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <a href="#" class="text-[13px] text-amber-600 hover:underline underline-offset-2 font-medium">
              Preprint: The S-Index: How Many Researchers Has Your Data Enabled? (coming soon)
            </a>
          </div>

          <div class="flex items-center gap-2">
            <ExternalLink class="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <a href="#" class="text-[13px] text-amber-600 hover:underline underline-offset-2 font-medium">
              Journal publication (forthcoming)
            </a>
          </div>
        </div>
      </div>

      <h2 class="text-xl font-bold text-gray-900 pt-2">
        Formal Definition
      </h2>

      <p>
        Let <MathBlock tex="R" :display-mode="false" /> be the researcher for whom the S-index is being calculated,
        and let <MathBlock tex="D" :display-mode="false" /> be the set of all datasets shared or authored by
        <MathBlock tex="R" :display-mode="false" />.
      </p>

      <p>
        For each dataset <MathBlock tex="d \in D" :display-mode="false" />,
        let <MathBlock tex="A_d" :display-mode="false" /> denote the set of coauthors of dataset
        <MathBlock tex="d" :display-mode="false" />, and let
        <MathBlock tex="U_d" :display-mode="false" /> be the set of unique researchers who have authored a scientific
        output that uses dataset <MathBlock tex="d" :display-mode="false" />.
      </p>

      <p>
        The S-index for researcher <MathBlock tex="R" :display-mode="false" /> is:
      </p>

      <MathBlock tex="S(R) = \left|\; \bigcup_{d \in D} \left( U_d \setminus A_d \right) \setminus \{R\} \;\right|" />

      <p>
        A <strong>scientific output</strong> is any public research document with a persistent identifier and author
        list: articles, preprints, books, chapters, dissertations, reviews, letters, reports, and datasets that directly
        enable one of these.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">
        Dataset-Level S-Index
      </h2>

      <p>
        For a single dataset <MathBlock tex="d" :display-mode="false" />, the dataset S-index counts the unique external
        researchers who have used that specific dataset:
      </p>

      <MathBlock tex="S_{\text{dataset}}(d) = \left|\; U_d \setminus A_d \;\right|" />

      <h2 class="text-xl font-bold text-gray-900 pt-4">
        Projected S-Index
      </h2>

      <p>
        The S-index has an inherent feedback lag: scientific outputs must be created before they can cite a dataset.
        While counting preprints and theses reduces this lag, it may still be too long for early-career researchers.
      </p>

      <p>
        For each dataset <MathBlock tex="d" :display-mode="false" /> with
        <MathBlock tex="D_d" :display-mode="false" /> downloads in field
        <MathBlock tex="f" :display-mode="false" />, we estimate the number of researchers it will eventually enable:
      </p>

      <MathBlock tex="S_d^{*} = D_d \; r_f" />

      <p>
        Here, <MathBlock tex="r_f" :display-mode="false" /> is the field-specific conversion rate from downloads to
        unique users.
      </p>

      <p>
        Because the true S-index counts each researcher only once across all datasets, we apply a correction factor
        <MathBlock tex="c_n" :display-mode="false" /> for researchers with
        <MathBlock tex="n" :display-mode="false" /> datasets:
      </p>

      <MathBlock tex="S^{*} = c_n \sum_{d} \max\!\left( S_d^{*},\; S_d \right)" />

      <p>
        The correction factor accounts for user overlap across datasets. Both
        <MathBlock tex="r_f" :display-mode="false" /> and
        <MathBlock tex="c_n" :display-mode="false" /> are estimated from researchers whose datasets are at least
        36 months old.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">
        Data Pipeline
      </h2>

      <p>
        The calculation draws from OpenAlex, DataCite, Crossref, and ORCID, processing metadata rather than data itself.
        The pipeline involves identifying datasets, retrieving citing works, filtering qualifying publication types,
        extracting unique author IDs, excluding coauthors, and taking the union of unique researchers.
      </p>

      <div class="border-t border-gray-200 pt-6 mt-8">
        <p class="text-[13px] text-gray-500">
          For a higher-level overview, visit the
          <RouterLink
            to="/about"
            class="text-amber-600 hover:underline underline-offset-2 font-medium"
          >About</RouterLink>
          page.
        </p>
      </div>
    </div>
  </div>
</template>