<script setup lang="ts">
import SIndexIcon from './icons/SIndexIcon.vue';
</script>

<template>
  <footer class="mt-24 py-10 px-6 border-t border-gray-100">
    <div class="max-w-5xl mx-auto flex flex-col items-center gap-2.5">
      <div class="flex items-center gap-2 opacity-40">
        <SIndexIcon :size="20" />
        <span class="text-[10px] font-bold text-gray-700 tracking-wide uppercase">S-Index</span>
      </div>
      <p class="text-[10px] text-gray-500">Open source metric for valuing data sharing in science.</p>
      <p class="text-[9px] text-gray-400 mt-1">© 2026 S-Index Project · MIT License</p>
    </div>
  </footer>
</template>