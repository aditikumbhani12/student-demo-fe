<template>
  <v-row justify="center">
    <v-col cols="12" sm="10" md="6">
      <v-card class="mx-auto">
        <v-card-title>Register</v-card-title>

        <v-card-text>
          <v-form @submit.prevent="submitForm">
            <v-row dense>
              <v-col cols="12">
                <v-text-field
                  id="name"
                  name="name"
                  v-model="form.name"
                  label="Full Name"
                  :error-messages="fieldErrorMessages('name')"
                  @input="onInput('name')"
                  :aria-describedby="fieldErrorId('name')"
                  autofocus
                />
              </v-col>

              <v-col cols="12">
                <v-text-field
                  id="email"
                  name="email"
                  v-model="form.email"
                  label="Email"
                  :error-messages="fieldErrorMessages('email')"
                  @input="onInput('email')"
                  :aria-describedby="fieldErrorId('email')"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                  id="password"
                  name="password"
                  type="password"
                  v-model="form.password"
                  label="Password"
                  :error-messages="fieldErrorMessages('password')"
                  @input="onInput('password')"
                  :aria-describedby="fieldErrorId('password')"
                />
              </v-col>

              <v-col cols="12" md="6">
                <v-text-field
                  id="password_confirmation"
                  name="password_confirmation"
                  type="password"
                  v-model="form.password_confirmation"
                  label="Confirm Password"
                  :error-messages="fieldErrorMessages('password_confirmation')"
                  @input="onInput('password_confirmation')"
                  :aria-describedby="fieldErrorId('password_confirmation')"
                />
              </v-col>

              <v-col cols="12">
                <v-select
                  id="role"
                  name="role"
                  v-model="form.role"
                  :items="roleOptions"
                  label="Register as"
                  item-title="label"
                  item-value="value"
                  :error-messages="fieldErrorMessages('role')"
                  @change="onInput('role')"
                  :aria-describedby="fieldErrorId('role')"
                />
              </v-col>

              <v-col cols="12">
                <v-btn
                  type="submit"
                  class="mt-4"
                  block
                  color="primary"
                  :loading="loading"
                  :disabled="loading"
                >
                  Register
                </v-btn>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup>
import { reactive, ref, computed } from "vue";
import useVuelidate from "@vuelidate/core";
import {
  required,
  email as isEmail,
  minLength,
  sameAs,
  helpers,
} from "@vuelidate/validators";
import { useAuthStore } from "../stores/auth";
import { useRouter } from "vue-router";
import manageBackendErrors from "../lib/backendError.js";
import { useToastr } from "../lib/useToastr";

const $toastr = useToastr();

const router = useRouter();
const auth = useAuthStore();

const form = reactive({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "",
});

const roleOptions = [
  { label: "Teacher", value: "teacher" },
  { label: "Student", value: "student" },
];

const passwordRef = computed(() => form.password);

const {
  errors: backendErrors,
  setErrors,
  clearErrors,
  clearField,
} = manageBackendErrors();

const rules = {
  name: {
    required: helpers.withMessage("Name is required", required),
  },
  email: {
    required: helpers.withMessage("Email is required", required),
    email: helpers.withMessage("Invalid email", isEmail),
  },
  password: {
    required: helpers.withMessage("Password is required", required),
    min: helpers.withMessage("Password must be at least 6 characters", minLength(6)),
  },
  password_confirmation: {
    required: helpers.withMessage("Please confirm your password", required),
    sameAsPassword: helpers.withMessage(
      "Passwords do not match",
      sameAs(passwordRef)
    ),
  },
  role: {
    required: helpers.withMessage("Role is required", required),
  },
};

const v$ = useVuelidate(rules, form);

const loading = ref(false);

function fieldErrorId(field) {
  return `${field}_error`;
}

function fieldErrorMessages(field) {
  const vErrors = v$.value[field]?.$errors?.map((e) => e.$message) || [];
  const backend = backendErrors[field] ? [backendErrors[field]] : [];
  return [...vErrors, ...backend];
}

function onInput(field) {
  clearField(field);
  if (v$.value[field]) v$.value[field].$reset();
}

async function submitForm() {
  const valid = await v$.value.$validate();
  if (!valid) return;

  clearErrors();
  loading.value = true;

  try {
    await auth.register(form);
    $toastr.success("Registration successful!");
    router.push({ name: "Home" });
  } catch (err) {
    const status = err?.response?.status;
    if (status === 422) {
      setErrors(err);
      $toastr.error(err.response?.data?.message || "Please fix the form errors");
    } else {
      $toastr.error(err?.response?.data?.message || "Registration failed");
    }
  } finally {
    loading.value = false;
  }
}
</script>
