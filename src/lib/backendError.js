import { reactive } from "vue";

export default function useBackendErrors() {
  const errors = reactive({});

  function setErrors(err) {
    const serverErrors = err?.response?.data?.errors || {};
    Object.keys(serverErrors).forEach((key) => {
      errors[key] = serverErrors[key][0] || "Invalid";
    });
  }

  function clearErrors() {
    Object.keys(errors).forEach((key) => delete errors[key]);
  }

  function clearField(field) {
    delete errors[field];
  }

  return {
    errors,
    setErrors,
    clearErrors,
    clearField,
  };
}
