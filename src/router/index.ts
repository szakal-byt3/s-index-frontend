import { createRouter, createWebHistory } from "vue-router";

import LandingView from "@/core/views/LandingView.vue";
import AboutView from "@/core/views/AboutView.vue";
import MethodologyView from "@/core/views/MethodologyView.vue";

const router = createRouter({
    history: createWebHistory(),

    routes: [
        {
            path: "/",
            component: LandingView
        },
        {
            path: "/about",
            component: AboutView
        },
        {
            path: "/methodology",
            component: MethodologyView
        }
    ]
});

export default router;