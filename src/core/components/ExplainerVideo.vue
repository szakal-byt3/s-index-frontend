<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { Play, RotateCcw } from '@lucide/vue';

defineOptions({ name: 'ExplainerVideo' });

type Status = 'idle' | 'playing' | 'paused' | 'ended';

/** `navigator.connection` is not in lib.dom yet; only Save-Data is needed here. */
type DataSaverNavigator = Navigator & { connection?: { saveData?: boolean } };

/** Arrow-key step for the scrubber, in seconds. */
const SEEK_STEP = 5;

const video = useTemplateRef<HTMLVideoElement>('video');
const scrubber = useTemplateRef<HTMLDivElement>('scrubber');
const status = ref<Status>('idle');
const progress = ref(0);
const posterVisible = ref(true);
const scrubbing = ref(false);

/**
 * Autoplay is a courtesy, not the point: skip it when the reader asked for less motion,
 * when the labels would be too small to read anyway, and when they are watching their data.
 */
const canAutoplay = ref(false);

/** Nothing downloads beyond headers until playback is actually wanted. */
const preload = computed(() => (canAutoplay.value ? 'metadata' : 'none'));

const overlayLabel = computed(() => (status.value === 'ended' ? 'Replay' : 'Play'));
const overlayVisible = computed(() => status.value !== 'playing');
const percent = computed(() => Math.round(progress.value * 100));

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

function seekTo(seconds: number) {
  const el = video.value;
  if (!el?.duration) return;
  const clamped = Math.min(el.duration, Math.max(0, seconds));
  el.currentTime = clamped;
  progress.value = clamped / el.duration;
  // Seeking to the very end marks the element ended without firing the event, so mirror it here
  // or the overlay would offer Play and pressing it would be a no-op. Scrubbing back off the end
  // puts playback in reach again, so the overlay must stop offering Replay.
  if (clamped >= el.duration) status.value = 'ended';
  else if (status.value === 'ended') status.value = 'paused';
}

function seekToPointer(event: PointerEvent) {
  const track = scrubber.value;
  const el = video.value;
  if (!track || !el?.duration) return;
  const rect = track.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
  seekTo(ratio * el.duration);
}

function onScrubDown(event: PointerEvent) {
  scrubbing.value = true;
  // Pointer capture keeps the drag alive once the cursor leaves the thin track.
  (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  seekToPointer(event);
}

function onScrubMove(event: PointerEvent) {
  if (scrubbing.value) seekToPointer(event);
}

function onScrubUp(event: PointerEvent) {
  scrubbing.value = false;
  (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
}

function onScrubKey(event: KeyboardEvent) {
  const el = video.value;
  if (!el?.duration) return;

  if (event.key === 'ArrowLeft') seekTo(el.currentTime - SEEK_STEP);
  else if (event.key === 'ArrowRight') seekTo(el.currentTime + SEEK_STEP);
  else if (event.key === 'Home') seekTo(0);
  else if (event.key === 'End') seekTo(el.duration);
  else return;

  event.preventDefault();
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
    The hairlines matter most in dark mode, where the band's navy sits a few units off the
    page's own near-black and would otherwise read as a mismatched rectangle.
  -->
  <section class="border-y border-white/10 bg-[#0F172A] py-12 sm:py-16">
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="relative overflow-hidden rounded-xl bg-[#0F172A] ring-1 ring-white/10">
        <video
          ref="video"
          class="block aspect-video w-full"
          :preload="preload"
          poster="/explainer/s-index-explainer-poster.webp"
          muted
          playsinline
          disablepictureinpicture
          aria-label="How the S-index is computed, animated diagram, 37 seconds, no sound"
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

        <!--
          Sits above the play overlay so the animation stays scrubbable while paused, and
          carries a taller invisible grab zone than the 2px line it draws.
        -->
        <div
          ref="scrubber"
          class="group absolute inset-x-0 bottom-0 z-10 cursor-pointer touch-none pt-3 focus-visible:outline-none"
          role="slider"
          tabindex="0"
          aria-label="Seek through the animation"
          :aria-valuemin="0"
          :aria-valuemax="100"
          :aria-valuenow="percent"
          :aria-valuetext="`${percent}%`"
          @pointerdown="onScrubDown"
          @pointermove="onScrubMove"
          @pointerup="onScrubUp"
          @pointercancel="onScrubUp"
          @keydown="onScrubKey"
        >
          <div
            class="h-0.5 w-full bg-white/15 transition-[height] group-hover:h-1 group-focus-visible:h-1"
          >
            <div
              class="relative h-full bg-[#F59E0B]"
              :class="scrubbing ? '' : 'transition-[width] duration-150 ease-linear'"
              :style="{ width: `${progress * 100}%` }"
            >
              <span
                class="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-[#F59E0B] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                :class="scrubbing ? 'opacity-100' : ''"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
