import { createApp } from "vue";
import App from "./App.vue";
import "./style.css";
import { createPinia } from "pinia";
import router from "./router";
import ToastrPlugin from "./lib/toastr";
import "@mdi/font/css/materialdesignicons.css";
import { aliases, mdi } from "vuetify/iconsets/mdi";

// Vuetify required
import "vuetify/styles";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";

import { useAuthStore } from "./stores/auth";

const app = createApp(App);
const pinia = createPinia();

// create vuetify with components & directives
const vuetify = createVuetify({
    components,
    directives,
    icons: {
        defaultSet: "mdi",
        aliases,
        sets: { mdi },
    },
});
app.use(router);
app.use(pinia);
app.use(vuetify);
app.use(ToastrPlugin);

// load user profile then mount
const auth = useAuthStore();
auth.getUserProfile().finally(() => {
    app.mount("#app");
});

router.beforeEach((to, from, next) => {
    const auth = useAuthStore();

    // Not logged in?
    if (to.meta.requiresAuth && !auth.isLoggedIn) {
        return next({ name: "Login" });
    }

    // Check permission
    if (to.meta.permission && !auth.can(to.meta.permission)) {
        return next({ name: "Home" });
    }

    next();
});
