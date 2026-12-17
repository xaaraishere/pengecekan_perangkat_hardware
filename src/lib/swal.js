import Swal from "sweetalert2";

// Popup SweetAlert dirender di <body>, jadi warnanya dibaca saat alert dibuka,
// bukan saat modul dievaluasi. Class memakai token semantik (ink/surface/line)
// yang otomatis mengikuti tema gelap/terang.
const isLightTheme = () =>
  typeof document !== "undefined" &&
  document.documentElement.dataset.theme === "light";

const popupColors = () =>
  isLightTheme()
    ? {
        background: "#ffffff",
        color: "#0f172a", // ink terang
      }
    : {
        background: "#0f172a", // slate-900
        color: "#f8fafc", // slate-50
      };

const modalBackdrop = () =>
  isLightTheme() ? "rgba(15, 23, 42, 0.45)" : "rgba(0, 0, 0, 0.75)";

const swalCustomClass = {
  popup: "rounded-2xl border border-line shadow-2xl",
  title: "text-lg sm:text-xl font-bold text-ink",
  htmlContainer: "text-xs sm:text-sm text-ink-muted leading-relaxed",
  confirmButton:
    "rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold shadow-md active:scale-95 transition",
  cancelButton:
    "rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold bg-surface-raised hover:bg-line text-ink border border-line active:scale-95 transition",
};

const swalTheme = () => ({
  ...popupColors(),
  backdrop: modalBackdrop(),
  customClass: swalCustomClass,
});

/**
 * Toast Notification (Pojok Kanan Atas)
 */
export const Toast = {
  fire: (options) =>
    Swal.mixin({
      toast: true,
      position: "top-end",
      showConfirmButton: false,
      timer: 3500,
      timerProgressBar: true,
      backdrop: false,
      ...popupColors(),
      customClass: { popup: "rounded-xl border border-line shadow-xl" },
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      },
    }).fire(options),
};

/**
 * Modal Alert Sukses
 */
export const showSuccessAlert = (title = "Berhasil!", text = "") => {
  return Swal.fire({
    ...swalTheme(),
    icon: "success",
    title,
    text,
    confirmButtonColor: "#2563eb", // blue-600
    confirmButtonText: "Selesai",
  });
};

/**
 * Modal Alert Kesalahan / Validasi
 */
export const showErrorAlert = (title = "Terjadi Kesalahan", text = "") => {
  return Swal.fire({
    ...swalTheme(),
    icon: "error",
    title,
    text,
    confirmButtonColor: "#e11d48", // rose-600
    confirmButtonText: "Saya Mengerti",
  });
};

/**
 * Modal Alert Peringatan
 */
export const showWarningAlert = (title = "Peringatan", text = "") => {
  return Swal.fire({
    ...swalTheme(),
    icon: "warning",
    title,
    text,
    confirmButtonColor: "#d97706", // amber-600
    confirmButtonText: "Mengerti",
  });
};

/**
 * Modal Konfirmasi Interaktif (Pengganti window.confirm)
 */
export const showConfirmDialog = async ({
  title = "Apakah Anda Yakin?",
  text = "Tindakan ini tidak dapat dibatalkan.",
  confirmButtonText = "Ya, Lanjutkan",
  cancelButtonText = "Batal",
  icon = "warning",
} = {}) => {
  const result = await Swal.fire({
    ...swalTheme(),
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonColor: "#e11d48", // rose-600
    confirmButtonText,
    cancelButtonText,
    reverseButtons: true,
  });

  return result.isConfirmed;
};

/**
 * Dialog alasan penolakan (textarea wajib, maks 1000 karakter sesuai backend).
 * Mengembalikan string alasan yang sudah di-trim, atau "" bila dibatalkan.
 */
export const showRejectionReasonDialog = async ({
  title = "Tolak laporan?",
  text = "Status tidak bisa diubah lagi.",
  confirmButtonText = "Ya, Tolak",
  placeholder = "Contoh: Foto tanda tangan tidak terbaca, mohon unggah ulang.",
  required = true,
} = {}) => {
  const theme = swalTheme();
  const result = await Swal.fire({
    ...theme,
    customClass: {
      ...theme.customClass,
      input: "rounded-xl border border-line bg-surface-raised text-ink text-sm leading-relaxed",
    },
    title,
    text,
    input: "textarea",
    inputPlaceholder: placeholder,
    inputAttributes: {
      maxlength: 1000,
      "aria-label": "Alasan penolakan",
    },
    inputValidator: (value) => {
      const v = String(value || "").trim();
      if (required && !v) return "Alasan penolakan wajib diisi.";
      if (v.length > 1000) return "Alasan penolakan maksimal 1000 karakter.";
      return null;
    },
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#e11d48", // rose-600
    confirmButtonText,
    cancelButtonText: "Batal",
    reverseButtons: true,
  });

  return result.isConfirmed ? String(result.value || "").trim() : null;
};

export default Swal;
