import { useEffect, useState } from "react";
import { fetchMyHistories } from "./api";
import {
  getApprovalStatus,
  getClassName,
  getDosenName,
  getHistoryId,
  getPertemuan,
} from "./helpers";

export function useMyHistories() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let alive = true;

    (async () => {
      setLoading(true);
      setErr("");
      try {
        const data = await fetchMyHistories(controller.signal);
        if (!alive) return;
        setRows(
          data.map((h) => ({
            raw: h,
            idHistory: getHistoryId(h),
            tgl: h?.tanggal ?? "",
            pertemuan: getPertemuan(h),
            praktikum: h?.tipePraktikumModel?.namaPraktikum ?? "",
            lab: h?.idLab ?? "",
            kelas: getClassName(h),
            dosen: getDosenName(h),
            waktu: h?.waktu ?? "",
            persetujuan: getApprovalStatus(h),
          })),
        );
      } catch (e) {
        if (e?.name === "AbortError") return;
        if (alive) {
          setErr(e?.message || "Gagal memuat laporan Anda");
          setRows([]);
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
      controller.abort();
    };
  }, []);

  return { rows, loading, err };
}
