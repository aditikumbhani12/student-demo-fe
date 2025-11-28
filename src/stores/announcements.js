import { defineStore } from 'pinia';
import axios from "../lib/axios";

export const useAnnouncementsStore = defineStore('announcements', {
  state: () => ({
    list: [],
    pagination: null,
    current: null,
    loading: false,
  }),
  actions: {
    async fetch(page = 1, q = '') {
        this.loading = true;
        const res = await axios.get('/announcements', { params: { page, q } });
        this.list = res.data.data ?? res.data;
        this.pagination = res.data.meta ?? null;
        this.loading = false;
    },
    async fetchOne(id) {
      this.loading = true;
      const res = await axios.get(`/announcements/${id}`);
      this.current = res.data;
      this.loading = false;
    },
    async create(payload) {
      const res = await axios.post('/announcements', payload);
      return res.data;
    },
    async update(id, payload) {
      const res = await axios.put(`/announcements/${id}`, payload);
      return res.data;
    },
    async remove(id) {
      const res = await axios.delete(`/announcements/${id}`);
      return res;
    }
  }
});
