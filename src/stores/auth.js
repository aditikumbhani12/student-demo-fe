import { defineStore } from "pinia";
import axios from "../lib/axios";
import router from "../router";

export const useAuthStore = defineStore("auth", {
    state: () => ({
        user: null,
        token: null,
        roles: [],
        permissions: [],
    }),
    getters: {
        isLoggedIn: (s) => !!s.token,
        can: (state) => (perm) =>
            state.permissions?.includes(perm) || state.roles?.includes("admin"),
    },
    actions: {
        setAuth(payload) {
            this.user = payload.user;
            this.token = payload.token;
            this.roles = payload.roles ? Array.from(payload.roles) : [];
            this.permissions = payload.permissions
                ? Array.from(payload.permissions)
                : [];
            localStorage.setItem("token", this.token ?? "");
        },
        async getUserProfile() {
            const token = localStorage.getItem("token");
            if (token) {
                this.token = token;
                try {
                    const res = await axios.get("/user");
                    this.user = res.data.user;
                    this.roles = res.data.roles || [];
                    this.permissions = res.data.permissions || [];
                } catch (e) {
                    this.logout();
                }
            }
        },
        async register(payload) {
            try {
                const res = await axios.post("/register", payload);
                this.setAuth({
                    user: res.data.user,
                    token: res.data.token,
                    roles: res.data.roles,
                    permissions: res.data.permissions,
                });
            } catch (e) {
                throw e;
            }
        },
        async login(payload) {
            try {
                const res = await axios.post("/login", payload);
                this.setAuth({
                    user: res.data.user,
                    token: res.data.token,
                    roles: res.data.roles,
                    permissions: res.data.permissions,
                });
            } catch (e) {
                throw e;
            }
        },
        async logout() {
            try {
                await axios.post("/logout");
            } catch (e) {

            }
            this.user = null;
            this.token = null;
            this.roles = [];
            this.permissions = [];
            localStorage.removeItem("token");
            router.push({ name: "Login" });
        },
    },
});
