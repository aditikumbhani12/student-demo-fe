<template>
  <v-card>
    <v-card-title class="d-flex align-center">
      <div class="d-flex align-center">
        <div class="align-start">
          <div class="text-h6">Announcements</div>
        </div>
      </div>
      <v-spacer />
      <v-text-field
        v-model="query"
        placeholder="Search title or message"
        clearable
        dense
        hide-details
        append-inner-icon="mdi-magnify"
        @keyup.enter="search"
        @click:append-inner="search"
        class="me-3"
        style="max-width: 320px"
      />

      <v-btn v-if="auth.can('announcements.create')" color="primary" @click="goCreate">
        <v-icon left>mdi-plus</v-icon> New
      </v-btn>
    </v-card-title>

    <v-card-text>
      <v-data-table
        :headers="headers"
        :items="announcements.list"
        :items-per-page="paginationPerPage"
        :server-items-length="announcements.pagination?.total || 0"
        :page.sync="page"
        :loading="announcements.loading"
        class="elevation-1"
        item-key="id"
        disable-sort
        @click:row="openDetail"
        :items-per-page-options="[5, 10, 25, 50, 100]"
      >
        <template #item.title="{ item }">
          <div class="font-weight-medium" v-html="item.title"></div>
          <div
            class="text--secondary text-caption"
            style="
              white-space: normal;
              max-width: 420px;
              overflow: hidden;
              text-overflow: ellipsis;
            "
          >
            {{ stripHtml(item.message).slice(0, 150)
            }}<span v-if="item.message && item.message.length > 150">…</span>
          </div>
        </template>

        <template #item.class="{ item }">
          <span>{{ item.class ?? 'Global' }}</span>
        </template>

        <template #item.creator="{ item }">
          <div>{{ item.creator?.name ?? "—" }}</div>
          <div class="text-caption text--secondary">{{ item.creator?.email ?? "" }}</div>
        </template>

        <template #item.created_at="{ item }">
          {{ formatDate(item.created_at) }}
        </template>

        <template #item.actions="{ item }">
          <div class="d-flex align-center">
            <v-btn
              icon
              density="compact"
              variant="text"
              min-width="auto"
              :to="`/announcements/${item.id}`"
            >
              <v-icon size="20">mdi-eye</v-icon>
            </v-btn>

            <v-btn
              icon
              density="compact"
              variant="text"
              min-width="auto"
              v-if="auth.can('announcements.edit')"
              :to="`/announcements/${item.id}/edit`"
            >
              <v-icon size="20">mdi-pencil</v-icon>
            </v-btn>

            <v-btn
              icon
              density="compact"
              variant="text"
              min-width="auto"
              v-if="auth.can('announcements.delete')"
              @click.stop="confirmDelete(item)"
            >
              <v-icon size="20" color="red">mdi-delete</v-icon>
            </v-btn>
          </div>
        </template>

        <template #no-data>
          <v-row class="pa-6" align="center" justify="center">
            <div class="text-center">
              <div class="text-h6">No announcements</div>
              <div class="text-subtitle-2 text--secondary">
                Create one to get started.
              </div>
            </div>
          </v-row>
        </template>
      </v-data-table>

      <div class="d-flex justify-end mt-4" v-if="announcements.pagination">
        <v-pagination v-model="page" :length="announcements.pagination.last_page" />
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useAnnouncementsStore } from "../../stores/announcements";
import { useAuthStore } from "../../stores/auth";
import { useRouter } from "vue-router";

const announcements = useAnnouncementsStore();
const auth = useAuthStore();
const router = useRouter();

const page = ref(announcements.pagination?.current_page || 1);
const query = ref("");
const paginationPerPage = 5;

const headers = [
  { title: "Title", key: "title", value: "title", sortable: false },
  { title: "Class", key: "class", value: "class", sortable: false },
  { title: "Creator", key: "creator", value: "creator", sortable: false },
  { title: "Created", key: "created_at", value: "created_at", sortable: false },
  { title: "Actions", key: "actions", value: "actions", sortable: false, width: 160 },
];

onMounted(() => {
  load();
});

watch(page, (p) => {
  load(p, query.value);
});

function search() {
  page.value = 1;
  load(1, query.value);
}

async function load(p = 1, q = "") {
  await announcements.fetch(p, q);
  if (announcements.pagination && announcements.pagination.current_page) {
    page.value = announcements.pagination.current_page;
  }
}

function goCreate() {
  router.push({ name: "AnnouncementsCreate" });
}

function openDetail(evt, item) {
  if (item && item.id) {
    router.push({ name: "AnnouncementsDetail", params: { id: item.id } });
  }
}

function formatDate(dt) {
  if (!dt) return "";
  return new Date(dt).toLocaleString();
}

function stripHtml(html = "") {
  return html.replace(/<\/?[^>]+(>|$)/g, "");
}

async function confirmDelete(item) {
  if (!confirm("Delete this announcement?")) return;
  try {
    await announcements.remove(item.id);
    // refresh current page
    await load(page.value, query.value);
  } catch (err) {
    alert(err?.response?.data?.message || "Delete failed");
  }
}
</script>
