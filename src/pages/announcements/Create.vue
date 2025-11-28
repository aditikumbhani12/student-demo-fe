<template>
    <v-form @submit.prevent="submitForm">
  <v-card>
    <v-card-title>{{ isEdit ? "Edit" : "Create" }} Announcement</v-card-title>
    <v-card-text>
        <v-text-field
          v-model="form.title"
          label="Title"
          :error-messages="fieldErrorMessages('title')"
          @input="onInput('title')"
        />
        <v-textarea
          v-model="form.message"
          label="Message"
          rows="6"
          :error-messages="fieldErrorMessages('message')"
          @input="onInput('message')"
        />
        <v-text-field
          v-model="form.class"
          label="Class (optional)"
          :error-messages="fieldErrorMessages('class')"
          @input="onInput('class')"
        />
    </v-card-text>
    <v-card-actions>
      <v-spacer />
      <v-btn type="submit" color="primary" :loading="loading">{{ isEdit ? "Save" : "Create" }}</v-btn>
      <v-btn text @click="cancel">Cancel</v-btn>
    </v-card-actions>
  </v-card>
      </v-form>
</template>

<script setup>
import { reactive, ref, computed, onMounted } from "vue";
import useVuelidate from "@vuelidate/core";
import { required, helpers } from "@vuelidate/validators";
import { useAnnouncementsStore } from "../../stores/announcements";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore } from "../../stores/auth";
import manageBackendErrors from "../../lib/backendError";

const announcements = useAnnouncementsStore();
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const isEdit = computed(() => !!route.params.id);
const loading = ref(false);

const form = reactive({
  title: "",
  message: "",
  class: "",
});

const {
  errors: backendErrors,
  setErrors,
  clearErrors,
  clearField,
} = manageBackendErrors();

const rules = {
  title: { required: helpers.withMessage("Title is required", required) },
  message: { required: helpers.withMessage("Message is required", required) },
  class: {},
};

const v$ = useVuelidate(rules, form);

onMounted(async () => {
  if (isEdit.value) {
    await announcements.fetchOne(route.params.id);
    Object.assign(form, {
      title: announcements.current.title,
      message: announcements.current.message,
      class: announcements.current.class ?? "",
    });
  }
});

function fieldErrorMessages(field) {
  const vErrors = v$.value[field]?.$errors?.map((e) => e.$message) || [];
  const backend = backendErrors[field] ? [backendErrors[field]] : [];
  return [...vErrors, ...backend];
}
function onInput(field) {
  clearField(field);
  if (v$.value[field]) v$.value[field].$reset();
}

function cancel() {
  router.back();
}

async function submitForm() {
  const valid = await v$.value.$validate();
  if (!valid) return;
  clearErrors();
  loading.value = true;
  try {
    if (isEdit.value) {
      await announcements.update(route.params.id, form);
    } else {
      await announcements.create(form);
    }
    router.push({ name: "Announcements" });
  } catch (err) {
    if (err?.response?.status === 422) {
      setErrors(err);
    } else {
      alert(err?.response?.data?.message || "Failed");
    }
  } finally {
    loading.value = false;
  }
}
</script>
