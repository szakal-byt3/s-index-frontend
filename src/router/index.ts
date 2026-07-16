import { createRouter, createWebHistory } from 'vue-router';

import AboutView from '@/core/views/AboutView.vue';
import AuthorDetailView from '@/core/views/AuthorDetailView.vue';
import DatasetDetailView from '@/core/views/DatasetDetailView.vue';
import LandingView from '@/core/views/LandingView.vue';
import LeaderboardView from '@/core/views/LeaderboardView.vue';
import MethodologyView from '@/core/views/MethodologyView.vue';
import ReleaseStatusView from '@/core/views/ReleaseStatusView.vue';
import SearchResultsView from '@/core/views/SearchResultsView.vue';

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/',
      name: 'home',
      component: LandingView,
    },
    {
      path: '/search',
      name: 'search',
      component: SearchResultsView,
    },
    {
      path: '/authors/openalex/:id',
      name: 'author-openalex',
      component: AuthorDetailView,
    },
    {
      path: '/authors/orcid/:orcid',
      name: 'author-orcid',
      component: AuthorDetailView,
    },
    {
      path: '/datasets/:id',
      name: 'dataset-detail',
      component: DatasetDetailView,
    },
    {
      path: '/leaderboard',
      name: 'leaderboard',
      component: LeaderboardView,
    },
    {
      path: '/about',
      name: 'about',
      component: AboutView,
    },
    {
      path: '/methodology',
      name: 'methodology',
      component: MethodologyView,
    },
    {
      path: '/source-and-preprint',
      name: 'release-status',
      component: ReleaseStatusView,
    },
  ],
});

export default router;
