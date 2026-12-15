import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ApprovalBadge from "@/components/ui/ApprovalBadge";
import ApprovalTabs from "@/components/ui/ApprovalTabs";
import TablePage from "@/components/ui/TablePage";
import {
  APPROVAL_APPROVED,
  APPROVAL_OPTIONS,
  APPROVAL_PENDING,
  APPROVAL_REJECTED,
  historiPath,
  labNameFromCode,
  praktikumNameFromCode,
} from "@/features/praktikum/constants";
import { useMyHistories } from "@/features/praktikum/useMyHistories";

const FILTER_OPTIONS = [{ value: "all", label: "Semua" }, ...APPROVAL_OPTIONS];

const NOTE_BY_FILTER = {
  all: "Seluruh laporan yang Anda kirim, terbaru di atas.",
  [APPROVAL_PENDING]: "Laporan yang masih menunggu keputusan admin.",
  [APPROVAL_APPROVED]: "Laporan yang sudah disetujui admin.",
  [APPROVAL_REJECTED]: "Laporan yang ditolak admin.",
};

export default function MyReports() {
  const [filter, setFilter] = useState("all");
  const { rows, loading, err } = useMyHistories();
  const navigate = useNavigate();

  const filtered = useMemo(
    () => (filter === "all" ? rows : rows.filter((r) => r.persetujuan === filter)),
    [rows, filter],
  );

  const columns = [
    { key: "no", header: "#" },
    { key: "tgl", header: "Hari/Tanggal" },
    { key: "pertemuan", header: "Pertemuan", align: "center" },
    { key: "praktikum", header: "Praktikum" },
    { key: "lab", header: "Lab" },
    { key: "kelas", header: "Kelas" },
    { key: "dosen", header: "Dosen" },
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
        <button
          type="button"
          onClick={() => row.idHistory && navigate(historiPath(row.idHistory))}
          disabled={!row.idHistory}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium bg-slate-800 text-slate-100 ring-1 ring-slate-700 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-95"
        >
          Detail
        </button>
      ),
    },
  ];

  const tableRows = filtered.map((r, i) => ({
    idHistory: r.idHistory,
    no: i + 1,
    tgl: r.tgl,
    pertemuan: r.pertemuan,
    praktikum:
      r.praktikum ||
      praktikumNameFromCode(r.raw?.idPraktikum) ||
      "—",
    lab: labNameFromCode(r.lab) || "—",
    kelas: r.kelas || "—",
    dosen: r.dosen || "—",
    waktu: r.waktu || "—",
    status: r.persetujuan,
  }));

  const note = loading
    ? "Memuat laporan Anda…"
    : err
      ? `Error: ${err}`
      : filtered.length === 0
        ? "Belum ada laporan pada status ini."
        : `${filtered.length} laporan · ${NOTE_BY_FILTER[filter]}`;

  return (
    <div className="px-3 sm:px-6 lg:px-8 pt-3 pb-6">
      <TablePage
        containerClassName="py-0"
        title="Pelaporan Saya"
        note={note}
        toolbar={
          <ApprovalTabs
            value={filter}
            onChange={setFilter}
            options={FILTER_OPTIONS}
            label="Filter status pelaporan saya"
          />
        }
        emptyMessage="Belum ada laporan"
        emptySubtext="Laporan yang Anda kirim akan muncul di sini beserta status persetujuannya."
        columns={columns}
        rows={tableRows}
        enableSearch
        dateKey="tgl"
      />
    </div>
  );
}
