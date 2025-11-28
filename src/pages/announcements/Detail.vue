<template>
  <v-card>
    <v-card-title>{{ announcement?.title }}</v-card-title>
    <v-card-subtitle>
      <small>By {{ announcement?.creator?.name || 'Unknown' }} • {{ formatDate(announcement?.created_at) }}</small>
      <div v-if="announcement?.class">Class: {{ announcement.class }}</div>
    </v-card-subtitle>

    <v-card-text>
      <div v-html="announcement?.message"></div>
    </v-card-text>

    <v-card-actions>
      <v-spacer />
      <v-btn v-if="auth.can('announcements.edit')" :to="`/announcements/${announcement?.id}/edit`">Edit</v-btn>
      <v-btn v-if="auth.can('announcements.delete')" color="red" @click="remove">Delete</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAnnouncementsStore } from '../../stores/announcements';
import { useAuthStore } from '../../stores/auth';

const router = useRouter();
const route = useRoute();
const announcements = useAnnouncementsStore();
const auth = useAuthStore();

const announcement = ref(null);

onMounted(async () => {
  await announcements.fetchOne(route.params.id);
  announcement.value = announcements.current;
});

function formatDate(dt) { return new Date(dt).toLocaleString(); }

async function remove() {
  if (!confirm('Delete announcement?')) return;
  await announcements.remove(announcement.value.id);
  router.push({ name: 'Announcements' });
}
</script>
