import axios from "axios";
import { useAuthStore } from "../stores/auth";

const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
    headers: {
        Accept: "application/json",
    },
    validateStatus: (status) => status >= 200 && status < 300,
});

instance.interceptors.request.use((config) => {
    try {
        const auth = useAuthStore();
        if (auth.token) {
            config.headers.Authorization = `Bearer ${auth.token}`;
        }
    } catch (e) {
        const token = localStorage.getItem("token");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

instance.interceptors.response.use(
    (res) => res,
    (err) => {
        const status = err?.response?.status;

        if (status === 401) {
            try {
                const auth = useAuthStore();
                auth.logout();
            } catch (e) {
                localStorage.removeItem("token");
            }
        }

        return Promise.reject(err);
    }
);

export default instance;
