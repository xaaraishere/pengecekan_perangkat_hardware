import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ApprovalBadge from "@/components/ui/ApprovalBadge";
import TablePage from "@/components/ui/TablePage";
import {
  labNameFromCode,
  praktikumNameFromCode,
} from "@/features/praktikum/constants";
import { fetchDetailHistory } from "@/features/praktikum/api";
import {
  getApprovalStatus,
  getClassName,
  getDosenName,
  getPertemuan,
  getRejectionReason,
  getUserName,
  toAbsoluteUrl,
} from "@/features/praktikum/helpers";

const columns = [
  { key: "no", header: "#" },
  { key: "idDataLab", header: "ID Data Lab" },
  { key: "namaBarang", header: "Nama Barang" },
  { key: "jumlahAwal", header: "Jumlah Awal" },
  { key: "jumlahAkhir", header: "Jumlah Akhir" },
  { key: "jumlahRusak", header: "Jumlah Rusak" },
  { key: "catatan", header: "Catatan" },
];

const getIdDataLab = (it) =>
  it?.idDataLab ?? it?.dataLabModel?.idDataLab ?? it?.dataLabModel?.kode ?? "";

const getNamaBarang = (it) =>
  it?.namaBarang ??
  it?.barang?.nama ??
  it?.barangModel?.namaBarang ??
  it?.dataLabModel?.namaBarang ??
  it?.dataLabModel?.barangModel?.namaBarang ??
  "";

export default function HistoryDetail() {
  const { idHistory } = useParams();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr("");
      setHistory(null);
      try {
        const { details, history: header } = await fetchDetailHistory(
          idHistory || "",
        );
        if (alive) {
          setHistory(header);
          setRows(
            details.map((it, i) => ({
              no: i + 1,
              idDataLab: getIdDataLab(it),
              namaBarang: getNamaBarang(it),
              jumlahAwal: it?.jumlahAwal ?? "",
              jumlahAkhir: it?.jumlahAkhir ?? "",
              jumlahRusak: it?.jumlahRusak ?? "",
              catatan: it?.catatan ?? "—",
            })),
          );
        }
      } catch (e) {
        if (alive) setErr(e?.message || "Gagal memuat detail history");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [idHistory]);

  const rejectionReason = getRejectionReason(history);
  const fotoUrl = toAbsoluteUrl(history?.ttd);
  const pertemuan = getPertemuan(history);
  const praktikumName =
    history?.tipePraktikumModel?.namaPraktikum ||
    (history?.idPraktikum ? praktikumNameFromCode(history.idPraktikum) : "");
  const labName = history?.idLab ? labNameFromCode(history.idLab) : "";
  const infoItems = [
    { label: "Praktikum", value: praktikumName || "—" },
    { label: "Lab", value: labName || "—" },
    { label: "Hari/Tanggal", value: history?.tanggal || "—" },
    { label: "Pertemuan", value: pertemuan === "" ? "—" : pertemuan },
    { label: "Kelas", value: getClassName(history) || "—" },
    { label: "Dosen", value: getDosenName(history) || "—" },
    { label: "Asisten", value: getUserName(history) || "—" },
    { label: "Waktu", value: history?.waktu || "—" },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 pt-3 pb-8">
      <div className="mb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-ink bg-slate-800/80 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-hairline/10 mb-2 active:scale-95 transition"
        >
          ← Kembali
        </button>
      </div>
      {rejectionReason && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 sm:px-4 sm:py-3"
        >
          <p className="text-xs font-semibold text-rose-300 sm:text-sm">
            Laporan ditolak admin
          </p>
          <p className="mt-1 whitespace-pre-line text-xs text-ink sm:text-sm">
            {rejectionReason}
          </p>
        </div>
      )}
      {history && (
        <section className="mb-5 rounded-2xl border border-hairline/10 bg-slate-900/80 p-4 sm:p-5 shadow-sm backdrop-blur">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Informasi Laporan
            </h2>
            <ApprovalBadge value={getApprovalStatus(history)} />
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
            {infoItems.map((item) => (
              <div key={item.label}>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  {item.label}
                </dt>
                <dd className="mt-0.5 text-xs text-ink sm:text-sm break-words">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          {history?.tindakLanjut && (
            <div className="mt-4 border-t border-hairline/10 pt-3">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                Tindak Lanjut
              </p>
              <p className="mt-1 whitespace-pre-line text-xs text-ink sm:text-sm">
                {history.tindakLanjut}
              </p>
            </div>
          )}
          <div className="mt-4 border-t border-hairline/10 pt-4">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
              Foto Laporan
            </h3>
            {fotoUrl ? (
              <div className="flex justify-center">
                <a
                  href={fotoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block overflow-hidden rounded-xl border border-hairline/15 bg-slate-950/40 transition hover:border-blue-500/50"
                  title="Buka foto laporan ukuran penuh"
                >
                  <img
                    src={fotoUrl}
                    alt="Foto laporan praktikum"
                    className="mx-auto block h-auto max-h-[50vh] w-auto max-w-full object-contain sm:max-h-80 sm:max-w-md"
                  />
                </a>
              </div>
            ) : (
              <div className="grid h-36 place-items-center rounded-xl border border-dashed border-hairline/15 bg-slate-950/40 px-3 text-center text-xs text-slate-400">
                Foto laporan belum tersedia.
              </div>
            )}
          </div>
        </section>
      )}
      <TablePage
        title="Detail History"
        containerClassName="py-0"
        enableSearch={false}
        columns={columns}
        rows={rows}
        note={
          loading
            ? "Memuat detail histori…"
            : err
              ? `Error: ${err}`
              : rows.length === 0
                ? "Tidak ada detail perangkat. Laporan Pertemuan Biasa memang tidak memeriksa perangkat."
                : "*Berikut detail histori"
        }
      />
    </div>
  );
}
