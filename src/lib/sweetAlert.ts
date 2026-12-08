/** SweetAlertHandling **/
import Swal from "sweetalert2";
import { Messages } from "./config";

export const sweetErrorHandling = async (err: any) => {
  const error = err.response?.data ?? err;
  const message = error?.message ?? Messages.error1;
  await Swal.fire({
    icon: "error",
    text: message,
    showConfirmButton: false,
  });
};

export const sweetTopSuccessAlert = async (
  msg: string,
  duration: number = 2000
) => {
  await Swal.fire({
    position: "top-end",
    icon: "success",
    title: msg,
    showConfirmButton: false,
    timer: duration,
  });
};

export const sweetTopSmallSuccessAlert = async (
  msg: string,
  duration: number = 2000
) => {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: duration,
    timerProgressBar: true,
  });

  Toast.fire({
    icon: "success",
    title: msg,
  }).then();
};

export const sweetFailureProvider = (
  msg: string,
  show_button: boolean = false,
  forward_url: string = ""
) => {
  Swal.fire({
    icon: "error",
    title: msg,
    showConfirmButton: show_button,
    confirmButtonText: "OK",
  }).then(() => {
    if (forward_url !== "") {
      window.location.replace(forward_url);
    }
  });
};

/**
 * Tasdiqlash oynasi (window.confirm o'rniga): ekran markazida, Velora uslubida.
 * true qaytaradi — foydalanuvchi tasdiqladi, false — bekor qildi.
 */
export const sweetConfirm = async (options: {
  title: string;
  text?: string;
  confirmText: string;
  cancelText: string;
  danger?: boolean; // xavfli amal (bekor qilish) — tasdiq tugmasi jigarrang
}): Promise<boolean> => {
  const result = await Swal.fire({
    title: options.title,
    text: options.text,
    showCancelButton: true,
    confirmButtonText: options.confirmText,
    cancelButtonText: options.cancelText,
    reverseButtons: true, // bekor qilish chapda, tasdiq o'ngda
    focusCancel: options.danger,
    buttonsStyling: false,
    width: 440,
    customClass: {
      popup: "velora-swal",
      title: "velora-swal-title",
      htmlContainer: "velora-swal-text",
      actions: "velora-swal-actions",
      confirmButton: options.danger ? "btn-ink velora-swal-danger" : "btn-ink",
      cancelButton: "btn-line",
    },
    showClass: { popup: "velora-swal-in" },
    hideClass: { popup: "velora-swal-out" },
  });
  return result.isConfirmed;
};
