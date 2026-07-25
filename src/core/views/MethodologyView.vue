<script setup lang="ts">
import { ExternalLink } from '@lucide/vue';
import ExplainerVideo from '@/core/components/ExplainerVideo.vue';
import MathBlock from '@/core/components/MathBlock.vue';
</script>

<template>
  <div>
    <div class="max-w-2xl mx-auto px-4 py-8 sm:px-6 sm:py-12">
      <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight mb-6">Methodology</h1>

      <div class="space-y-6 text-[14px] text-gray-600 leading-relaxed">
        <div class="bg-gray-50 rounded-xl border border-gray-200/60 p-4 sm:p-5">
          <h3 class="text-[13px] font-bold text-gray-900 mb-2">Preprint and source</h3>

          <div class="flex items-center gap-2">
            <ExternalLink class="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <RouterLink
              :to="{ name: 'release-status' }"
              class="text-[13px] text-amber-600 hover:underline underline-offset-2 font-medium"
              >Source and preprint coming soon</RouterLink
            >
          </div>
        </div>

        <h2 class="text-xl font-bold text-gray-900 pt-2">Formal Definition</h2>

        <p>
          Let <MathBlock tex="R" :display-mode="false" /> be the researcher for whom the S-index is
          being calculated, and let <MathBlock tex="D" :display-mode="false" /> be the set of all
          datasets shared or authored by <MathBlock tex="R" :display-mode="false" />. A qualifying
          dataset is a deposit labeled "dataset" or similar with a permanent identifier and either
          public access to the data or, for controlled-access data, a documented request path.
        </p>

        <p>
          For each dataset <MathBlock tex="d \in D" :display-mode="false" />, let
          <MathBlock tex="A_d" :display-mode="false" /> denote the set of coauthors of dataset
          <MathBlock tex="d" :display-mode="false" />, and let
          <MathBlock tex="U_d" :display-mode="false" /> be the set of unique researchers who have
          authored at least one scientific work that uses dataset
          <MathBlock tex="d" :display-mode="false" />.
        </p>

        <p>The S-index for researcher <MathBlock tex="R" :display-mode="false" /> is:</p>

        <MathBlock
          tex="S(R) = \left|\; \bigcup_{d \in D} \left( U_d \setminus A_d \right) \setminus \{R\} \;\right|"
        />

        <p>
          A <strong>scientific work</strong> is a paper or article, preprint, book, book chapter,
          dissertation or thesis, review, letter, or report. A dataset also counts when it is
          directly used to create one of those works.
        </p>

        <div class="bg-gray-50 rounded-xl border border-gray-200/60 p-4 sm:p-5">
          <h3 class="text-[13px] font-bold text-gray-900 mb-2">Prototype scope</h3>
          <p class="text-[13px] text-gray-600 leading-relaxed">
            The current calculator is limited to cited OpenAlex records classified as datasets and
            qualifying works that formally cite them. It cannot yet detect informal reuse or every
            repository record, so its scores are lower bounds on the full S-index defined above.
          </p>
        </div>

        <h2 class="text-xl font-bold text-gray-900 pt-4">Dataset-Level S-index</h2>

        <p>
          For a single dataset <MathBlock tex="d" :display-mode="false" />, the dataset S-index
          counts the unique external researchers who have used that specific dataset:
        </p>

        <MathBlock tex="S_{\text{dataset}}(d) = \left|\; U_d \setminus A_d \;\right|" />

        <h2 class="text-xl font-bold text-gray-900 pt-4">Data Pipeline</h2>

        <p>
          The current calculator processes OpenAlex metadata rather than the underlying data. It
          identifies cited records classified as datasets, retrieves citing works, filters
          qualifying work types, extracts unique OpenAlex author IDs, excludes dataset authors, and
          takes the union of the remaining researchers. Future versions are intended to add
          DataCite, Crossref, ORCID, and other repository connectors.
        </p>

        <h2 class="text-xl font-bold text-gray-900 pt-4">Coming soon: projected S-index</h2>

        <p>
          We plan to add a separately labeled projected S-index to give early-career researchers a
          faster, but less reliable, signal before enough citing works have accumulated. It would
          use early indicators such as dataset downloads and would not replace the citation-based
          S-index.
        </p>

        <div class="border-t border-gray-200 pt-6 mt-8">
          <p class="text-[13px] text-gray-500">
            For a higher-level overview, visit the
            <RouterLink
              to="/about"
              class="text-amber-600 hover:underline underline-offset-2 font-medium"
              >About</RouterLink
            >
            page.
          </p>
        </div>
      </div>
    </div>

    <ExplainerVideo
      heading="The definition, in motion"
      blurb="The same rules the formula states, played out on one growing citation network: coauthors excluded on data they helped create, each researcher counted once, and a dataset split that leaves S unchanged."
    />
  </div>
</template>
