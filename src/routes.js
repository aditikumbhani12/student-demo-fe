import Register from "./pages/Register.vue";
import Login from "./pages/Login.vue";
import Home from "./pages/Home.vue";
import AnnouncementList from "./pages/announcements/List.vue";
import AnnouncementCreate from "./pages/announcements/Create.vue";
import AnnouncementEdit from "./pages/announcements/Create.vue";
import AnnouncementDetail from "./pages/announcements/Detail.vue";

export default [
    {
        path: "/",
        name: "Home",
        component: Home,
        meta: { requiresAuth: true }, // protect Home page
    },
    {
        path: "/register",
        name: "Register",
        component: Register,
        meta: { guestOnly: true, hideSidebar: true }, // logged-in users cannot open register
    },
    {
        path: "/login",
        name: "Login",
        component: Login,
        meta: { guestOnly: true, hideSidebar: true },
    },
    {
        path: "/announcements",
        name: "Announcements",
        component: AnnouncementList,
        meta: { requiresAuth: true, permission: "announcements.view" },
    },
    {
        path: "/announcements/create",
        name: "AnnouncementsCreate",
        component: AnnouncementCreate,
        meta: { requiresAuth: true, permission: "announcements.create"  },
    },
    {
        path: "/announcements/:id",
        name: "AnnouncementsDetail",
        component: AnnouncementDetail,
        meta: { requiresAuth: true, permission: "announcements.view"  },
    },
    {
        path: "/announcements/:id/edit",
        name: "AnnouncementsEdit",
        component: AnnouncementEdit,
        meta: { requiresAuth: true, permission: "announcements.edit"  },
    },
];
