<template>
  <v-app>
    <!-- TOP BAR -->
    <v-app-bar flat color="primary" dark>
      <v-app-bar-nav-icon @click="drawer = !drawer" class="d-md-none" />

      <v-toolbar-title class="font-weight-bold" > Demo School </v-toolbar-title>

      <v-spacer></v-spacer>

      <div v-if="auth.isLoggedIn">
        <v-btn text @click="logout">Logout</v-btn>
      </div>

      <div v-else>
        <RouterLink to="/login"><v-btn text>Login</v-btn></RouterLink>
        <RouterLink to="/register"><v-btn text>Register</v-btn></RouterLink>
      </div>
    </v-app-bar>

    <!-- SIDE NAV -->
    <v-navigation-drawer v-model="drawer" app v-if="showSidebar" style="width:max-content">
      <v-list density="compact" nav>
        <v-list-item
          v-for="item in filteredMenu"
          :key="item.title"
          :to="item.to"
          router
          nav
          density="compact"
        >
          <template #prepend>
            <v-icon size="20" class="me-2">{{ item.icon }}</v-icon>
          </template>

          <v-list-item-title class="text-body-2">
            {{ item.title }}
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- MAIN CONTENT -->
    <v-main>
      <v-container class="mt-5">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed } from "vue";
import { useAuthStore } from "./stores/auth";
import { useRouter, useRoute } from "vue-router";

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const drawer = ref(true);

const showSidebar = computed(() => {
  if (!auth.isLoggedIn) return false;

  if (route.meta && route.meta.hideSidebar) return false;

  return true;
});

const menu = [
  { title: "Home", icon: "mdi-home", to: "/" },
  {
    title: "Announcements",
    icon: "mdi-bullhorn",
    to: "/announcements",
    permission: "announcements.view",
  },
];

const filteredMenu = computed(() => {
  if (!auth.isLoggedIn) return [];
  return menu.filter((item) => !item.permission || auth.can(item.permission));
});

function logout() {
  auth.logout();
  router.push("/login");
}
</script>

<style>
html,
body,
#app {
  height: 100%;
}
</style>
