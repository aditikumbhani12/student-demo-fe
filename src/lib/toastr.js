import toastr from "toastr";
import "toastr/build/toastr.min.css";

export default {
    install: (app) => {
        toastr.options = {
            closeButton: true,
            progressBar: true,
            positionClass: "toast-top-right",
            timeOut: 3000,
            extendedTimeOut: 1000,
            newestOnTop: true,
            preventDuplicates: true,
        };

        // Attach to Vue global properties
        app.config.globalProperties.$toastr = toastr;
    },
};

export const toast = toastr;
