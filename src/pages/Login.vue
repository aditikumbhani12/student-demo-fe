<template>
  <v-container>
    <v-row justify="center">
      <v-col cols="12" md="6">
        <v-card class="mx-auto">
          <v-card-title>Login</v-card-title>

          <v-card-text>
            <v-form @submit.prevent="submitForm">
              <v-row dense>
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

                <v-col cols="12">
                  <v-text-field
                    id="password"
                    name="password"
                    v-model="form.password"
                    type="password"
                    label="Password"
                    :error-messages="fieldErrorMessages('password')"
                    @input="onInput('password')"
                    :aria-describedby="fieldErrorId('password')"
                  />
                </v-col>

                <v-col cols="12">
                  <v-btn
                    class="mt-4"
                    type="submit"
                    block
                    color="primary"
                    :loading="loading"
                    :disabled="loading"
                  >
                    Login
                  </v-btn>
                </v-col>
              </v-row>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { reactive, ref } from "vue";
import useVuelidate from "@vuelidate/core";
import { required, email as isEmail, minLength, helpers } from "@vuelidate/validators";
import { useAuthStore } from "../stores/auth";
import { useRouter } from "vue-router";
import manageBackendErrors from '../lib/backendError.js';
import { useToastr } from "../lib/useToastr";

const $toastr = useToastr();

const router = useRouter();
const auth = useAuthStore();

const form = reactive({
  email: "",
  password: "",
});

const { errors: fieldErrors, setErrors, clearErrors, clearField } = manageBackendErrors();

const rules = {
  email: {
    required: helpers.withMessage("Email is required", required),
    email: helpers.withMessage("Invalid email", isEmail),
  },
  password: {
    required: helpers.withMessage("Password is required", required),
    min: helpers.withMessage("Password must be at least 6 characters", minLength(6)),
  },
};

const v$ = useVuelidate(rules, form);

const loading = ref(false);

function fieldErrorId(field) {
  return `${field}_error`;
}

// merge Vuelidate messages + backend messages for v-text-field
function fieldErrorMessages(field) {
  const vErrors = v$.value[field]?.$errors?.map(e => e.$message) || [];
  const backend = fieldErrors[field] ? [fieldErrors[field]] : [];
  return [...vErrors, ...backend];
}

// clear backend error for a specific field when user types
function onInput(field) {
  clearField(field);
  // reset vuelidate for that field so client errors re-evaluate
  if (v$.value[field]) v$.value[field].$reset();
}

async function submitForm() {
  const valid = await v$.value.$validate();
  if (!valid) return;

  clearErrors();
  loading.value = true;

  try {
    await auth.login(form);
    $toastr.success("Login successful!");
    router.push({ name: "Home" });
  } catch (err) {
    const status = err?.response?.status;
    if (status === 422) {
      setErrors(err);
      $toastr.error(err.response?.data?.message || "Please fix the highlighted fields");
    } else if (status === 401) {
      $toastr.error(err?.response?.data?.message || "Invalid credentials");
    } else {
      $toastr.error("Something went wrong. Please try again.");
    }
  } finally {
    loading.value = false;
  }
}
</script>
