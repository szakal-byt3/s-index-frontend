<template>
  <div class="max-w-2xl mx-auto px-4 py-8 sm:px-6 sm:py-12">
    <p class="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-600 mb-3">
      Release status
    </p>

    <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">
      Source and preprint coming soon
    </h1>

    <p class="mt-5 max-w-xl text-[14px] text-gray-600 leading-relaxed">
      We are currently preparing the source code and a preprint describing the methodology and pilot
      study for public release. Coming soon.
    </p>

    <div class="mt-8 border-t border-gray-200 pt-6">
      <RouterLink
        :to="{ name: 'methodology' }"
        class="text-[13px] font-medium text-amber-600 hover:underline underline-offset-2"
        >Read the current methodology overview</RouterLink
      >
    </div>
  </div>
</template>
