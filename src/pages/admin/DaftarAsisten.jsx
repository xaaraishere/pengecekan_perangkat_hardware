/* eslint-disable no-undef */
import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import { Table } from "@/components/ui/DataTable";
import { apiGet, apiPut } from "@/lib/apiClient";
import {
  Toast,
  showConfirmDialog,
  showRejectionReasonDialog,
} from "@/lib/swal";

const USER_STATUSES = ["PENDING", "ACTIVE", "REJECTED", "DISABLED"];

function sortByNim(a, b) {
  return String(a.nim || "").localeCompare(String(b.nim || ""));
}

function filterRows(rows, q, roleFilter) {
  let base = rows;
  if (roleFilter !== "ALL") {
    base = base.filter((r) => r.role === roleFilter);
  }
  if (!q.trim()) return base;
  const needle = q.toLowerCase();
  return base.filter(
    (r) =>
      String(r.nim).toLowerCase().includes(needle) ||
      String(r.nama).toLowerCase().includes(needle) ||
      String(r.email).toLowerCase().includes(needle) ||
      String(r.role).toLowerCase().includes(needle)
  );
}

function formatDateTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function mapRoleFromId(idRole) {
  const raw = (idRole ?? "").toString().trim().toUpperCase();
  const asNum = Number.isNaN(Number(raw)) ? null : Number(raw);
  if (asNum === 1) return "admin";
  if (asNum === 2) return "asisten";
  if (raw === "ADM" || raw === "ADMIN") return "admin";
  if (raw === "AST" || raw === "ASISTEN" || raw === "ASSISTANT")
    return "asisten";
  return "other";
}

function normalizeUser(u) {
  const idUser = u?.idUser ?? u?.userId ?? u?.id ?? u?._id ?? null;
  const nim = u?.nim ?? u?.NIM ?? u?.username ?? "";
  const nama = u?.nama ?? u?.name ?? u?.fullName ?? "";
  const email = u?.email ?? u?.mail ?? "-";

  const idRole =
    u?.idRole ??
    u?.roleId ??
    u?.role_id ??
    u?.roleCode ??
    u?.role ??
    u?.userRole;
  const role = mapRoleFromId(idRole);

  const rawStatus = String(u?.status ?? "").trim().toUpperCase();
  // Fallback hanya untuk payload backend lama yang masih memakai isActive.
  const status = USER_STATUSES.includes(rawStatus)
    ? rawStatus
    : u?.isActive === true
    ? "ACTIVE"
    : "PENDING";

  return {
    idUser,
    nim,
    nama,
    email,
    role,
    status,
    rejectedAt: u?.rejectedAt ?? null,
    rejectedById: u?.rejectedById ?? null,
    rejectionReason: u?.rejectionReason ?? null,
  };
}

export default function DaftarAsisten() {
  const [tab, setTab] = useState("aktif");
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL"); // ALL | admin | asisten

  const [users, setUsers] = useState([]); // status ACTIVE
  const [pending, setPending] = useState([]); // status PENDING
  const [disabled, setDisabled] = useState([]); // status DISABLED
  const [rejected, setRejected] = useState([]); // status REJECTED
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  // === penanda request terbaru untuk cegah race condition ===
  const reqRef = useRef(0);

  const fetchAllUsers = useCallback(async () => {
    const myId = ++reqRef.current; // id untuk request ini
    setLoading(true);
    if (myId === reqRef.current) setError("");

    try {
      const payload = await apiGet("/auth/getAllUser");
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
        ? payload.data
        : Array.isArray(payload?.users)
        ? payload.users
        : [];

      // OAuth (Google) accounts are created with nim: null, so do not
      // require a NIM or those users never reach the table.
      const norm = list.map(normalizeUser).filter((u) => !!u.idUser);

      // hanya update jika ini masih request terbaru
      if (myId !== reqRef.current) return;
      setUsers(norm.filter((u) => u.status === "ACTIVE").sort(sortByNim));
      setPending(norm.filter((u) => u.status === "PENDING").sort(sortByNim));
      setDisabled(norm.filter((u) => u.status === "DISABLED").sort(sortByNim));
      setRejected(norm.filter((u) => u.status === "REJECTED").sort(sortByNim));
      setError("");
    } catch (err) {
      if (myId !== reqRef.current) return; // abaikan error request lama
      console.error(err);
      setError(err?.message || "Gagal memuat data.");
    } finally {
      if (myId === reqRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]);

  const handleDeactivate = useCallback(
    async (idUser) => {
      const ok = await showConfirmDialog({
        title: "Nonaktifkan pengguna?",
        text: "Pengguna yang dinonaktifkan tidak bisa login sampai diaktifkan kembali.",
        confirmButtonText: "Ya, Nonaktifkan",
      });
      if (!ok) return;

      setProcessingId(idUser);
      try {
        await apiPut(`/auth/deactivate/${encodeURIComponent(idUser)}`, {});
        Toast.fire({ icon: "success", title: "Pengguna dinonaktifkan" });
        await fetchAllUsers();
      } catch (e) {
        console.error(e);
        Toast.fire({
          icon: "error",
          title: e?.message || "Gagal menonaktifkan pengguna",
        });
        await fetchAllUsers();
      } finally {
        setProcessingId(null);
      }
    },
    [fetchAllUsers]
  );

  const handleActivate = useCallback(
    async (idUser, kind) => {
      const isReactivation = kind === "disabled";
      const ok = await showConfirmDialog({
        title: isReactivation
          ? "Aktifkan kembali pengguna?"
          : "Terima pengguna?",
        text: isReactivation
          ? "Pengguna akan diaktifkan kembali dan bisa login."
          : "Pengguna akan disetujui dan bisa login.",
        confirmButtonText: isReactivation ? "Ya, Aktifkan" : "Ya, Terima",
        icon: "question",
      });
      if (!ok) return;

      setProcessingId(idUser);
      try {
        await apiPut(`/auth/changeStatus/${encodeURIComponent(idUser)}`, {});
        Toast.fire({
          icon: "success",
          title: isReactivation
            ? "Pengguna diaktifkan kembali"
            : "Pengguna diterima",
        });
        await fetchAllUsers();
      } catch (e) {
        console.error(e);
        Toast.fire({
          icon: "error",
          title: e?.message || "Gagal mengaktifkan pengguna",
        });
        await fetchAllUsers();
      } finally {
        setProcessingId(null);
      }
    },
    [fetchAllUsers]
  );

  const handleReject = useCallback(
    async (idUser) => {
      const reason = await showRejectionReasonDialog({
        title: "Tolak pengguna?",
        text: "Pengguna yang ditolak tidak bisa login dan akun tidak dapat diaktifkan kembali.",
        confirmButtonText: "Ya, Tolak",
        placeholder: "Contoh: NIM tidak terdaftar sebagai asisten lab (opsional)",
        required: false,
      });
      if (reason === null) return;

      setProcessingId(idUser);
      try {
        await apiPut(
          `/auth/reject/${encodeURIComponent(idUser)}`,
          reason ? { rejectionReason: reason } : {}
        );
        Toast.fire({ icon: "success", title: "Pengguna ditolak" });
        await fetchAllUsers();
      } catch (e) {
        console.error(e);
        Toast.fire({
          icon: "error",
          title: e?.message || "Gagal menolak pengguna",
        });
        await fetchAllUsers();
      } finally {
        setProcessingId(null);
      }
    },
    [fetchAllUsers]
  );

  // COLUMNS: Aktif
  const columnsList = useMemo(
    () => [
      { key: "no", header: "#" },
      { key: "nim", header: "NIM" },
      { key: "nama", header: "Nama" },
      { key: "email", header: "Email" },
      { key: "role", header: "Role" },
      {
        key: "aksi",
        header: "",
        render: (_, row) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleDeactivate(row.idUser)}
              disabled={processingId === row.idUser}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
            >
              {processingId === row.idUser ? "Memproses..." : "Nonaktifkan"}
            </button>
          </div>
        ),
      },
    ],
    [processingId, handleDeactivate]
  );

  // COLUMNS: Pending (terima / tolak)
  const columnsPending = useMemo(
    () => [
      { key: "no", header: "#" },
      { key: "nim", header: "NIM" },
      { key: "nama", header: "Nama" },
      { key: "email", header: "Email" },
      { key: "role", header: "Role" },
      {
        key: "aksi",
        header: "",
        render: (_, row) => (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => handleReject(row.idUser)}
              disabled={processingId === row.idUser}
              className="rounded-lg border border-rose-500/60 px-3 py-1.5 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 disabled:opacity-60"
            >
              Tolak
            </button>
            <button
              type="button"
              onClick={() => handleActivate(row.idUser, "pending")}
              disabled={processingId === row.idUser}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {processingId === row.idUser ? "Memproses..." : "Terima"}
            </button>
          </div>
        ),
      },
    ],
    [processingId, handleReject, handleActivate]
  );

  // COLUMNS: Nonaktif (aktifkan kembali)
  const columnsDisabled = useMemo(
    () => [
      { key: "no", header: "#" },
      { key: "nim", header: "NIM" },
      { key: "nama", header: "Nama" },
      { key: "email", header: "Email" },
      { key: "role", header: "Role" },
      {
        key: "aksi",
        header: "",
        render: (_, row) => (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleActivate(row.idUser, "disabled")}
              disabled={processingId === row.idUser}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {processingId === row.idUser ? "Memproses..." : "Aktifkan"}
            </button>
          </div>
        ),
      },
    ],
    [processingId, handleActivate]
  );

  // COLUMNS: Ditolak
  const columnsRejected = useMemo(
    () => [
      { key: "no", header: "#" },
      { key: "nim", header: "NIM" },
      { key: "nama", header: "Nama" },
      { key: "email", header: "Email" },
      { key: "role", header: "Role" },
      { key: "alasan", header: "Alasan Penolakan" },
      { key: "ditolak", header: "Ditolak Pada" },
    ],
    []
  );

  const rowsByTab = useMemo(() => {
    const mapRows = (list, extra) =>
      list.map((u, i) => ({
        no: i + 1,
        idUser: u.idUser,
        nim: u.nim || "-",
        nama: u.nama,
        email: u.email || "-",
        role: u.role || "other",
        ...extra(u),
      }));

    return {
      aktif: filterRows(
        mapRows(users, () => ({})),
        q,
        roleFilter
      ),
      pending: filterRows(
        mapRows(pending, () => ({})),
        q,
        roleFilter
      ),
      nonaktif: filterRows(
        mapRows(disabled, () => ({})),
        q,
        roleFilter
      ),
      ditolak: filterRows(
        mapRows(rejected, (u) => ({
          alasan: u.rejectionReason || "-",
          ditolak: formatDateTime(u.rejectedAt),
        })),
        q,
        roleFilter
      ),
    };
  }, [q, roleFilter, users, pending, disabled, rejected]);

  const tabs = [
    { key: "aktif", label: `Aktif (${users.length})` },
    { key: "pending", label: `Pending (${pending.length})` },
    { key: "nonaktif", label: `Nonaktif (${disabled.length})` },
    { key: "ditolak", label: `Ditolak (${rejected.length})` },
  ];

  const activeRows = rowsByTab[tab] || [];
  const activeColumns =
    tab === "aktif"
      ? columnsList
      : tab === "pending"
      ? columnsPending
      : tab === "nonaktif"
      ? columnsDisabled
      : columnsRejected;

  return (
    <div className="p-3 sm:p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-ink">Data Pengguna</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchAllUsers}
            disabled={loading}
            className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-slate-600 disabled:opacity-60"
          >
            {loading ? "Muat..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            className={`rounded-xl px-4 py-2 text-sm font-medium ${
              tab === t.key
                ? "bg-blue-600 text-white"
                : "bg-slate-800 text-slate-200 hover:bg-slate-700"
            }`}
            onClick={() => setTab(t.key)}
            aria-pressed={tab === t.key}
            type="button"
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search + Role Filter */}
      <div className="flex w-full gap-2">
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari NIM/Nama/Email/Role…"
          className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-600"
          aria-label="Kolom pencarian"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-600"
          aria-label="Filter role"
          title="Filter role"
        >
          <option value="ALL">Semua Role</option>
          <option value="admin">Admin</option>
          <option value="asisten">Asisten</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <Table columns={activeColumns} data={activeRows} />
    </div>
  );
}
