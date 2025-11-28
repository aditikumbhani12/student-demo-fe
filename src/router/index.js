import { createRouter, createWebHistory } from "vue-router";
import routes from "../routes";
import { useAuthStore } from "../stores/auth";

const router = createRouter({
    history: createWebHistory(),
    routes,
});

export default router;
