import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router';

import LandingView from '@/core/views/LandingView.vue';

const LANDING_TITLE = 'S-index — How many researchers has your data enabled?';

function routeValue(value: unknown): string {
  if (Array.isArray(value)) return String(value[0] || '').trim();
  return String(value || '').trim();
}

function titleForRoute(route: RouteLocationNormalized): string {
  switch (route.name) {
    case 'home':
      return LANDING_TITLE;
    case 'search': {
      const query = routeValue(route.query.q);
      return query ? `Search for “${query}” — S-index` : 'Search — S-index';
    }
    case 'author-openalex':
      return `Researcher ${routeValue(route.params.id)} — S-index`;
    case 'author-orcid':
      return `Researcher ${routeValue(route.params.orcid)} — S-index`;
    case 'dataset-detail':
      return `Dataset ${routeValue(route.params.id)} — S-index`;
    case 'leaderboard':
      return 'Leaderboards — S-index';
    case 'about':
      return 'About the S-index';
    case 'methodology':
      return 'Methodology — S-index';
    case 'release-status':
      return 'Source and preprint — S-index';
    case 'not-found':
      return 'Page not found — S-index';
    default:
      return LANDING_TITLE;
  }
}

const router = createRouter({
  history: createWebHistory(),

  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, behavior: 'smooth' };
    return { top: 0 };
  },

  routes: [
    {
      path: '/',
      name: 'home',
      component: LandingView,
    },
    {
      path: '/search',
      name: 'search',
      component: () => import('@/core/views/SearchResultsView.vue'),
    },
    {
      path: '/authors/openalex/:id',
      name: 'author-openalex',
      component: () => import('@/core/views/AuthorDetailView.vue'),
    },
    {
      path: '/authors/orcid/:orcid',
      name: 'author-orcid',
      component: () => import('@/core/views/AuthorDetailView.vue'),
    },
    {
      path: '/datasets/:id',
      name: 'dataset-detail',
      component: () => import('@/core/views/DatasetDetailView.vue'),
    },
    {
      path: '/leaderboard',
      name: 'leaderboard',
      component: () => import('@/core/views/LeaderboardView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/core/views/AboutView.vue'),
    },
    {
      path: '/methodology',
      name: 'methodology',
      component: () => import('@/core/views/MethodologyView.vue'),
    },
    {
      path: '/source-and-preprint',
      name: 'release-status',
      component: () => import('@/core/views/ReleaseStatusView.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/core/views/NotFoundView.vue'),
    },
  ],
});

router.afterEach((to) => {
  const title = titleForRoute(to);
  document.title = title;
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
});

export default router;
