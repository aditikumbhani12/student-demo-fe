<template>
  <v-container class="mt-6" fluid>
    <v-row justify="center">
      <v-col cols="12" md="5">
        <v-card>
          <v-card-title class="d-flex align-center">

            <!-- Avatar -->
            <v-avatar size="64" class="me-4">
              <template v-if="userAvatar">
                <v-img :src="userAvatar" />
              </template>
              <template v-else>
                <div class="avatar-fallback">{{ userInitial }}</div>
              </template>
            </v-avatar>

            <!-- User Info -->
            <div>
              <div class="text-h6">{{ auth.user?.name }}</div>
              <div class="text-caption text--secondary">
                {{ auth.roles.join(', ') || 'No role assigned' }}
              </div>
            </div>
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text>
            <div class="mb-4">
              <strong>Email:</strong>
              <div class="text-body-2">{{ auth.user?.email }}</div>
            </div>

            <div class="mb-4">
              <strong>Joined:</strong>
              <div class="text-body-2">{{ formatDate(auth.user?.created_at) }}</div>
            </div>

            <div class="mb-4">
              <strong>Roles:</strong>
              <div>
                <v-chip
                  v-for="r in auth.roles"
                  :key="r"
                  size="small"
                  class="me-2 mb-2"
                  color="primary"
                  variant="tonal"
                >
                  {{ r }}
                </v-chip>
              </div>
            </div>

            <v-btn block color="error" @click="logout" prepend-icon="mdi-logout">
              Logout
            </v-btn>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const router = useRouter();
const auth = useAuthStore();

const userAvatar = computed(() => auth.user?.avatar || null);
const userInitial = computed(() =>
  auth.user?.name ? auth.user.name.charAt(0).toUpperCase() : "?"
);

function logout() {
  auth.logout();
  router.push({ name: "Login" });
}

function formatDate(dt) {
  return dt ? new Date(dt).toLocaleDateString() : "";
}
</script>

<style scoped>
.avatar-fallback {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e0e0e0;
  border-radius: 50%;
  font-weight: 600;
  font-size: 20px;
  color: #424242;
}
</style>
