<script setup lang="ts">
import { RouterView } from 'vue-router';
import Navbar from '@/core/components/Navbar.vue';
import Footer from './core/components/Footer.vue';

</script>

<template>
  <div class="min-h-screen bg-white font-sans text-gray-900 antialiased">
    <Navbar />
    <router-view v-slot="{ Component, route }">
      <transition name="fade" mode="out-in">
        <component :is="Component" :key="route.fullPath"/>
      </transition>
    </router-view>
    <Footer />
  </div>
</template>
<style scoped></style>
