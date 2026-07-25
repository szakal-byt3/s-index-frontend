<script setup lang="ts">
/** The three prize-winning metrics from the NIH Data Sharing Index (S-index) Challenge. */
const challengeWinners = [
  {
    name: 'Scholar Data',
    url: 'https://scholardata.io/',
    theme: 'scholar-data',
    place: 'First place',
    team: "Bhavesh Patel, Aaron Y. Lee, Sanjay Soundarajan, Cecilia S. Lee, James O'Neill, and Aydan Gasimova",
    summary:
      'A D-index blends FAIRness, sustained citations, and wider mentions, while a researcher’s S-index sums those dataset scores.',
  },
  {
    name: 'SHARE Score',
    url: 'https://sharescore.org/',
    theme: 'share-score',
    place: 'Second place',
    team: 'Shuhan He, Yijian He, Louise Corscadden, Lawrence Jiang, Boyu Peng, Bifei Hao, Santosh Adhikari, Allison Goff, Shivani Pimparkar, Pedram Safari, Joshua Goldstein, David M. Liebovitz, and Andrew Marshall',
    summary:
      'Twenty-five transparent evidence checks score datasets at deposit, then an h-index-like S-index rewards researchers who repeatedly share well-documented data.',
  },
  {
    name: 'Data Sharing Index',
    url: 'https://datasharingindex.org/',
    theme: 'data-sharing',
    place: 'Third place',
    team: 'Griffin Weber, Katy Börner, Amy Brand, Kristi Holmes, Daniel Hook, John Inglis, Chonnettia Jones, Arjun Krishnan, and Steinn Sigurdsson',
    summary:
      'Each dataset’s direct and indirect citations are benchmarked against field-and-year peers, then those dataset scores are summed across a researcher’s portfolio.',
  },
];
</script>

<template>
  <div class="max-w-2xl mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight mb-6">About the S-index</h1>

    <div class="space-y-6 text-[14px] text-gray-600 leading-relaxed">
      <p>
        The S-index asks one question:
        <strong>"How many researchers has your data enabled?"</strong>
        It counts each researcher once when they use one or more of your shared datasets to produce
        at least one scientific work.
      </p>

      <div class="bg-amber-50/50 rounded-xl border border-amber-200/40 p-4 sm:p-5">
        <h3 class="text-[13px] font-bold text-gray-900 mb-2">About this prototype</h3>

        <p class="text-[13px] text-gray-600 leading-relaxed">
          The current prototype estimates that number from qualifying OpenAlex works that formally
          cite a dataset. Because formal citations do not capture every instance of reuse, displayed
          scores are lower bounds.
        </p>
      </div>

      <h2 class="text-xl font-bold text-gray-900 pt-4">Why It Matters</h2>

      <p>
        Data sharing has become a mandate without a reward. The 2023 NIH Data Management and Sharing
        Policy requires researchers to share their data, yet career progression still relies on
        metrics measuring paper production and impact. Such metrics ignore researchers who spend
        months cleaning, documenting, and sharing datasets.
      </p>

      <p>
        By counting researchers enabled rather than datasets published or citations accumulated, the
        S-index measures the breadth and spread of useful data. Conceptually, S = 30 means your data
        has enabled 30 other researchers to produce research. Each researcher you enable becomes
        visible proof of your contribution.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">Design Principles</h2>

      <p>
        <strong>Count people, not things.</strong>
        Enabled researchers are the natural unit for measuring data sharing—not dataset counts,
        citations, downloads, views, quality indicators, or other artifacts. Because S measures
        breadth rather than depth, each researcher counts once, regardless of how many times they
        use your data.
      </p>

      <p>
        <strong>Count each researcher once across all your data.</strong>
        Each downstream researcher is counted once across all of your datasets, so splitting a
        dataset cannot inflate S. This respects data-sharing norms across fields: researchers do not
        have to restructure their data to fit the metric. It also avoids ambiguity around versions
        and dataset splits and makes “salami slicing” ineffective as a way to inflate S.
      </p>

      <p>
        <strong>Exclude coauthors at the dataset level.</strong>
        Coauthors do not count toward a dataset they helped create, but they can count when they
        reuse another of your datasets. This encourages FAIR practices and usability beyond a
        dataset's immediate circle without penalizing collaboration. Want a higher S? Make your data
        so good that strangers can publish with it.
      </p>

      <p>
        <strong>Be simple.</strong>
        Simplicity builds trust. The S-index is designed to be transparent, so its strengths and
        limitations are clear and can be taken into account.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">Metrics Shape Behavior</h2>

      <p><strong>Would science improve if every scientist optimized for S?</strong></p>

      <p>
        We believe it would. Researchers increase their S by sharing data that other researchers
        actually use. This encourages both FAIR practices and data quality. FAIR supports reuse by
        both people and machines: researchers need data they can find, access, understand, and use
        in practice, while interoperability helps the software and systems they rely on read and
        combine those data. The data must also be useful enough that others want to build new
        scientific work from it.
      </p>

      <p>S aims to capture one practical outcome of FAIR data: reuse by other researchers.</p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">Data Sources</h2>

      <p>
        The current prototype uses OpenAlex metadata to calculate scores, including records OpenAlex
        gathers from sources such as Crossref. Future versions could broaden coverage through
        DataCite, ORCID, and repository-specific connectors.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">Hidden Stewards</h2>

      <p>
        The S-index can surface "hidden stewards" — researchers overlooked by traditional metrics
        but whose datasets have enabled extensive downstream research. You can explore examples from
        the pilot study on the
        <RouterLink
          :to="{ name: 'leaderboard', query: { tab: 'stewards' } }"
          class="text-amber-600 hover:underline underline-offset-2 font-medium"
          >Leaderboard</RouterLink
        >.
      </p>

      <h2 class="text-xl font-bold text-gray-900 pt-4">Origins and Release</h2>

      <p>
        The S-index was developed in response to the NIH's call for new metrics that value data
        sharing alongside traditional research outputs. It is designed to complement, not replace,
        existing metrics.
      </p>

      <p>
        The source code and a preprint describing the methodology and pilot study are being prepared
        for public release. See the
        <RouterLink
          :to="{ name: 'release-status' }"
          class="text-amber-600 hover:underline underline-offset-2 font-medium"
          >release status</RouterLink
        >
        for details.
      </p>

      <h2 id="challenge-winners" class="text-xl font-bold text-gray-900 pt-4 scroll-mt-20">
        The Other Challenge Metrics
      </h2>

      <p>
        Our metric aims to be as simple as possible while maximizing useful information to assist
        human judgement. But sometimes you need more nuance or complexity. The three winning teams
        are wonderful examples of this in action.
      </p>

      <ul class="space-y-4">
        <li
          v-for="winner in challengeWinners"
          :key="winner.url"
          :class="['winner-card', `winner-card--${winner.theme}`]"
          class="rounded-xl border p-4 sm:p-5"
        >
          <div class="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <a
              :href="winner.url"
              target="_blank"
              rel="noopener noreferrer"
              class="winner-card__link text-[15px] font-bold hover:underline underline-offset-2"
              >{{ winner.name }}</a
            >

            <span class="winner-card__place rounded-full px-2 py-0.5 text-[11px] font-semibold">{{
              winner.place
            }}</span>
          </div>

          <p class="winner-card__team mt-1 text-[13px]">{{ winner.team }}</p>

          <p class="winner-card__summary mt-2 text-[14px] leading-relaxed">
            {{ winner.summary }}
          </p>
        </li>
      </ul>

      <p class="text-[13px] italic text-gray-500 leading-relaxed">
        Note: as the S-index challenge generated multiple S-indices, we may be renaming ours to
        avoid name collision issues. We will be discussing this with the other winners.
      </p>

      <div class="border-t border-gray-200 pt-6 mt-8">
        <p class="text-[13px] text-gray-500">
          For the metric's formal definition and technical implementation, see the
          <RouterLink
            to="/methodology"
            class="text-amber-600 hover:underline underline-offset-2 font-medium"
            >Methodology</RouterLink
          >
          page.
        </p>
      </div>
    </div>

    <section class="mt-12 border-t border-gray-200 pt-10" aria-labelledby="about-creators">
      <div class="rounded-2xl bg-gray-50/80 p-5 sm:p-7">
        <h2 id="about-creators" class="text-xl font-bold text-gray-900">About the Creators</h2>

        <div class="mt-6 grid gap-7 text-[14px] leading-relaxed text-gray-600 sm:grid-cols-2">
          <p>
            <strong class="text-gray-900">Taom Sakal</strong> is an early-career science
            professional. He earned his Ph.D. in Ecology, Evolution, and Marine Biology from the
            University of California, Santa Barbara, where he studied the mathematics underlying
            microbiome evolution.
          </p>

          <p>
            <strong class="text-gray-900">Luke Sakal</strong> is an early-career technology
            professional with an M.S. in Computer Science from California State University, Chico.
            His expertise includes web development, IT infrastructure, scalable microservices, and
            cybersecurity.
          </p>
        </div>

        <p class="mt-7 border-l-2 border-amber-300 pl-4 text-[13px] leading-relaxed text-gray-500">
          Taom designed the index, interface, and logo. Luke developed the site's underlying
          software and brought it to life.
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.winner-card {
  border-color: var(--winner-border);
  background: var(--winner-surface);
  box-shadow: 0 10px 30px -24px var(--winner-shadow);
}

.winner-card__link {
  color: var(--winner-link);
  transition: color 150ms ease;
}

.winner-card__link:hover {
  color: var(--winner-link-hover);
}

.winner-card__place {
  color: var(--winner-badge-text);
  background: var(--winner-badge);
}

.winner-card__team {
  color: var(--winner-team);
}

.winner-card__summary {
  color: var(--winner-summary);
}

.winner-card--scholar-data {
  --winner-border: #a7f3d0;
  --winner-surface: linear-gradient(135deg, #ffffff, #f0fdf8);
  --winner-shadow: rgb(0 188 125 / 26%);
  --winner-link: #007a52;
  --winner-link-hover: #005c3e;
  --winner-badge: #d1fae5;
  --winner-badge-text: #047857;
  --winner-team: #79716b;
  --winner-summary: #1c1917;
}

.winner-card--share-score {
  --winner-border: #bfdbfe;
  --winner-surface: linear-gradient(135deg, #ffffff, #eff7ff);
  --winner-shadow: rgb(24 100 171 / 25%);
  --winner-link: #1864ab;
  --winner-link-hover: #0b4f86;
  --winner-badge: #d0ebff;
  --winner-badge-text: #0b4f86;
  --winner-team: #4b647a;
  --winner-summary: #17324d;
}

.winner-card--data-sharing {
  --winner-border: #c7d2fe;
  --winner-surface: linear-gradient(135deg, #f8faff, #f7f5ff);
  --winner-shadow: rgb(59 130 246 / 22%);
  --winner-link: #4f46e5;
  --winner-link-hover: #3730a3;
  --winner-link-gradient: linear-gradient(135deg, #2563eb, #7c3aed);
  --winner-link-gradient-hover: linear-gradient(135deg, #1d4ed8, #6d28d9);
  --winner-badge: linear-gradient(135deg, #2563eb, #7c3aed);
  --winner-badge-text: #ffffff;
  --winner-team: #64748b;
  --winner-summary: #334155;
}

:global(.dark .winner-card--scholar-data) {
  --winner-border: #14503c;
  --winner-surface: linear-gradient(135deg, #101a17, #0d211a);
  --winner-shadow: rgb(0 188 125 / 35%);
  --winner-link: #00bc7d;
  --winner-link-hover: #5fe3b3;
  --winner-badge: #14503c;
  --winner-badge-text: #a7f3d0;
  --winner-team: #a8b6b0;
  --winner-summary: #ecfdf5;
}

:global(.dark .winner-card--share-score) {
  --winner-border: rgb(114 226 255 / 30%);
  --winner-surface:
    radial-gradient(circle at 84% 32%, rgb(19 136 218 / 22%), transparent 38%),
    linear-gradient(122deg, #061b3a, #082852 46%, #031a36);
  --winner-shadow: rgb(6 27 58 / 80%);
  --winner-link: #72e2ff;
  --winner-link-hover: #d0ebff;
  --winner-badge: #72e2ff;
  --winner-badge-text: #041629;
  --winner-team: #b9daf3;
  --winner-summary: #eaf6ff;
}

:global(.dark .winner-card--data-sharing) {
  --winner-border: #374151;
  --winner-surface:
    radial-gradient(ellipse at 18% 45%, rgb(59 130 246 / 14%), transparent 52%),
    radial-gradient(ellipse at 82% 45%, rgb(139 92 246 / 14%), transparent 52%), #162032;
  --winner-shadow: rgb(10 15 26 / 85%);
  --winner-link: #8ba8ff;
  --winner-link-hover: #c4b5fd;
  --winner-link-gradient: linear-gradient(135deg, #60a5fa, #a78bfa);
  --winner-link-gradient-hover: linear-gradient(135deg, #93c5fd, #c4b5fd);
  --winner-badge: linear-gradient(135deg, #2563eb, #7c3aed);
  --winner-badge-text: #ffffff;
  --winner-team: #aeb7c7;
  --winner-summary: #e5e7eb;
}

.winner-card--data-sharing .winner-card__link {
  color: transparent;
  background-image: var(--winner-link-gradient);
  background-clip: text;
  -webkit-background-clip: text;
}

.winner-card--data-sharing .winner-card__link:hover {
  background-image: var(--winner-link-gradient-hover);
}
</style>
