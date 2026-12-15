import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TablePage from "@/components/ui/TablePage";
import ApprovalBadge from "@/components/ui/ApprovalBadge";
import ApprovalTabs from "@/components/ui/ApprovalTabs";
import {
  APPROVAL_APPROVED,
  APPROVAL_PENDING,
  APPROVAL_REJECTED,
  historiPath,
  labNameFromCode,
  praktikumNameFromCode,
} from "@/features/praktikum/constants";
import { changeStatusApproval } from "@/features/praktikum/api";
import { useApprovalList } from "@/features/praktikum/useApprovalList";
import { notifyApprovalChanged } from "@/features/praktikum/usePendingApprovalCount";
import {
  getApprovalStatus,
  getClassName,
  getDosenName,
  getHistoryId,
  getPertemuan,
  getUserName,
} from "@/features/praktikum/helpers";
import {
  showConfirmDialog,
  showErrorAlert,
  showRejectionReasonDialog,
  showSuccessAlert,
} from "@/lib/swal";

export default function PersetujuanPelaporan() {
  const [status, setStatus] = useState(APPROVAL_PENDING);
  const [busyId, setBusyId] = useState("");
  const { rows, loading, err, reload } = useApprovalList(status);
  const navigate = useNavigate();

  const submitDecision = async (row, next, rejectionReason = "") => {
    const isApprove = next === APPROVAL_APPROVED;
    setBusyId(row.idHistory);
    try {
      await changeStatusApproval(row.idHistory, next, rejectionReason);
      notifyApprovalChanged();
      await showSuccessAlert(
        "Status diperbarui",
        `Laporan ditandai ${isApprove ? "disetujui" : "ditolak"}.`,
      );
      reload();
    } catch (e) {
      await showErrorAlert("Gagal mengubah status", e?.message || "Coba lagi.");
      // 409 berarti laporan sudah diproses; muat ulang agar status terbaru tampil.
      reload();
      notifyApprovalChanged();
    } finally {
      setBusyId("");
    }
  };

  const decide = async (row, next) => {
    const isApprove = next === APPROVAL_APPROVED;
    const context = `Laporan ${row.praktikum}, pertemuan ${row.pertemuan}, oleh ${row.asisten}`;

    if (!isApprove) {
      // Backend mewajibkan rejectionReason saat menolak; alasan tampil di halaman detail.
      const reason = await showRejectionReasonDialog({
        title: "Tolak laporan?",
        text: `${context} akan ditandai ditolak. Status tidak bisa diubah lagi.`,
      });
      if (!reason) return;
      await submitDecision(row, next, reason);
      return;
    }

    const ok = await showConfirmDialog({
      title: "Setujui laporan?",
      text: `${context} akan ditandai disetujui. Status tidak bisa diubah lagi.`,
      confirmButtonText: "Ya, Setujui",
      icon: "question",
    });
    if (!ok) return;
    await submitDecision(row, next);
  };

  const columns = [
    { key: "no", header: "#" },
    { key: "tgl", header: "Hari/Tanggal" },
    { key: "pertemuan", header: "Pertemuan", align: "center" },
    { key: "praktikum", header: "Praktikum" },
    { key: "lab", header: "Lab" },
    { key: "kelas", header: "Kelas" },
    { key: "dosen", header: "Dosen" },
    { key: "asisten", header: "Asisten" },
    { key: "waktu", header: "Waktu" },
    {
      key: "status",
      header: "Status",
      render: (v) => <ApprovalBadge value={v} />,
    },
    {
      key: "aksi",
      header: "Aksi",
      render: (_v, row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => row.idHistory && navigate(historiPath(row.idHistory))}
            disabled={!row.idHistory}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium bg-slate-800 text-slate-100 ring-1 ring-slate-700 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-95"
          >
            Detail
          </button>

          {row.status === APPROVAL_PENDING &&
            (busyId === row.idHistory ? (
              <span className="px-2 py-1.5 text-xs text-slate-400">
                Memproses…
              </span>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => decide(row, APPROVAL_APPROVED)}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium bg-emerald-600 text-white hover:bg-emerald-500 transition active:scale-95"
                >
                  Setujui
                </button>
                <button
                  type="button"
                  onClick={() => decide(row, APPROVAL_REJECTED)}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium bg-rose-600 text-white hover:bg-rose-500 transition active:scale-95"
                >
                  Tolak
                </button>
              </>
            ))}
        </div>
      ),
    },
  ];

  const tableRows = rows.map((h, i) => ({
    no: i + 1,
    idHistory: getHistoryId(h),
    tgl: h?.tanggal ?? "",
    pertemuan: getPertemuan(h),
    praktikum:
      h?.tipePraktikumModel?.namaPraktikum ||
      praktikumNameFromCode(h?.idPraktikum),
    lab: labNameFromCode(h?.idLab),
    kelas: getClassName(h),
    dosen: getDosenName(h),
    asisten: getUserName(h) || "-",
    waktu: h?.waktu ?? "",
    status: getApprovalStatus(h),
  }));

  const note = loading
    ? "Memuat daftar laporan…"
    : err
      ? `Error: ${err}`
      : status === APPROVAL_PENDING
        ? "Laporan menunggu keputusan admin."
        : status === APPROVAL_APPROVED
          ? "Laporan yang sudah disetujui."
          : "Laporan yang ditolak.";

  return (
    <div className="px-3 sm:px-6 lg:px-8 pt-3 pb-6">
      <div>
        <TablePage
          containerClassName="py-0"
          title="Persetujuan Laporan"
          note={note}
          toolbar={<ApprovalTabs value={status} onChange={setStatus} />}
          emptyMessage="Belum ada laporan pada status ini"
          emptySubtext="Laporan baru akan muncul di sini setelah asisten mengirimkannya."
          columns={columns}
          rows={tableRows}
          enableSearch
          dateKey="tgl"
        />
      </div>
    </div>
  );
}
