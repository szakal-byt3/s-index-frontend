<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { Play, RotateCcw } from '@lucide/vue';

defineOptions({ name: 'ExplainerVideo' });

withDefaults(
  defineProps<{
    heading?: string;
    blurb?: string;
  }>(),
  {
    heading: 'How the S-index is computed',
    blurb:
      'One dataset, one growing citation network. Amber means the pathway counts toward S: a researcher who used data they did not help create, counted once no matter how often they come back.',
  },
);

type Status = 'idle' | 'playing' | 'paused' | 'ended';

/** `navigator.connection` is not in lib.dom yet; only Save-Data is needed here. */
type DataSaverNavigator = Navigator & { connection?: { saveData?: boolean } };

const DURATION_LABEL = '37 seconds, no sound';

const video = useTemplateRef<HTMLVideoElement>('video');
const status = ref<Status>('idle');
const progress = ref(0);
const posterVisible = ref(true);

/**
 * Autoplay is a courtesy, not the point: skip it when the reader asked for less motion,
 * when the labels would be too small to read anyway, and when they are watching their data.
 */
const canAutoplay = ref(false);

/** Nothing downloads beyond headers until playback is actually wanted. */
const preload = computed(() => (canAutoplay.value ? 'metadata' : 'none'));

const overlayLabel = computed(() => (status.value === 'ended' ? 'Replay' : 'Play'));
const overlayVisible = computed(() => status.value !== 'playing');

let observer: IntersectionObserver | null = null;
// Distinguishes "scrolled away" from "the reader pressed pause", so only the former resumes.
let pausedByScroll = false;

function autoplayEligible(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!window.matchMedia('(min-width: 768px)').matches) return false;
  return !(navigator as DataSaverNavigator).connection?.saveData;
}

function start() {
  const el = video.value;
  if (!el) return;
  // A blocked autoplay promise is a normal outcome, not an error: stay on the poster.
  el.play().catch(() => {
    if (status.value !== 'ended') status.value = 'idle';
  });
}

function toggle() {
  const el = video.value;
  if (!el) return;
  pausedByScroll = false;
  if (status.value === 'playing') {
    el.pause();
    return;
  }
  if (status.value === 'ended') el.currentTime = 0;
  start();
}

function onPlay() {
  status.value = 'playing';
}

function onPause() {
  if (status.value !== 'ended') status.value = 'paused';
}

function onEnded() {
  status.value = 'ended';
  progress.value = 1;
}

function onTimeUpdate() {
  const el = video.value;
  if (!el?.duration) return;
  progress.value = el.currentTime / el.duration;
  // Only retire the poster once frames are genuinely advancing. A play() that resolves but
  // stalls (hidden tab, cold network) would otherwise leave the near-empty opening canvas.
  if (el.currentTime > 0) posterVisible.value = false;
}

onMounted(() => {
  canAutoplay.value = autoplayEligible();

  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;

      if (entry.isIntersecting) {
        if (status.value === 'idle' && canAutoplay.value) start();
        else if (status.value === 'paused' && pausedByScroll) start();
        return;
      }

      if (status.value === 'playing') {
        pausedByScroll = true;
        video.value?.pause();
      }
    },
    { threshold: 0.5 },
  );

  if (video.value) observer.observe(video.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
});
</script>

<template>
  <!--
    The band is navy in both themes on purpose. The animation's palette is built for a dark
    ground (near-white labels, slate glyphs), so it is the section that adapts, not the video.
  -->
  <!--
    The hairlines matter most in dark mode, where the band's navy sits a few units off the
    page's own near-black and would otherwise read as a mismatched rectangle rather than a
    deliberate section.
  -->
  <section class="border-y border-white/10 bg-[#0F172A] py-12 sm:py-16">
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="mx-auto max-w-2xl text-center">
        <p class="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">
          The S-index
        </p>
        <h2 class="mt-2 text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-[28px]">
          {{ heading }}
        </h2>
        <p id="explainer-blurb" class="mt-3 text-[14px] leading-relaxed text-[#94A3B8]">
          {{ blurb }}
        </p>
      </div>

      <div
        class="relative mt-8 overflow-hidden rounded-xl bg-[#0F172A] ring-1 ring-white/10 sm:mt-10"
      >
        <video
          ref="video"
          class="block aspect-video w-full"
          :preload="preload"
          poster="/explainer/s-index-explainer-poster.webp"
          muted
          playsinline
          disablepictureinpicture
          aria-describedby="explainer-blurb"
          :aria-label="`How the S-index is computed, animated diagram, ${DURATION_LABEL}`"
          @play="onPlay"
          @pause="onPause"
          @ended="onEnded"
          @timeupdate="onTimeUpdate"
          @click="toggle"
        >
          <source src="/explainer/s-index-explainer.webm" type="video/webm" />
          <source src="/explainer/s-index-explainer.mp4" type="video/mp4" />
        </video>

        <!--
          The poster is the animation's own last frame, so it doubles as the reduced-motion
          still. It cross-fades out once frames advance, softening the jump back to the empty
          opening canvas; opacity rather than v-show, so the fade can actually run.
        -->
        <img
          src="/explainer/s-index-explainer-poster.webp"
          alt=""
          aria-hidden="true"
          class="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
          :class="posterVisible ? 'opacity-100' : 'opacity-0'"
        />

        <button
          v-show="overlayVisible"
          type="button"
          class="absolute inset-0 flex items-center justify-center bg-[#0F172A]/30 transition-colors hover:bg-[#0F172A]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-inset"
          @click="toggle"
        >
          <span
            class="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-5 py-2.5 text-[13px] font-semibold text-[#0F172A] shadow-lg"
          >
            <component
              :is="status === 'ended' ? RotateCcw : Play"
              class="h-4 w-4"
              aria-hidden="true"
            />
            {{ overlayLabel }}
          </span>
          <span class="sr-only">{{ overlayLabel }} the S-index explainer animation</span>
        </button>

        <div
          v-show="status !== 'idle'"
          class="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-white/10"
          aria-hidden="true"
        >
          <div
            class="h-full bg-[#F59E0B] transition-[width] duration-150 ease-linear"
            :style="{ width: `${progress * 100}%` }"
          />
        </div>
      </div>

      <p class="mt-4 text-center text-[12px] text-[#64748B]">
        {{ DURATION_LABEL }}
      </p>
    </div>
  </section>
</template>
