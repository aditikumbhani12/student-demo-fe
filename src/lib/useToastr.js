import { getCurrentInstance } from "vue";

export function useToastr() {
  const inst = getCurrentInstance();
  return inst?.proxy?.$toastr;
}
