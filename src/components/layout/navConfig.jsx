/* eslint-disable react-refresh/only-export-components */
// Konfigurasi navigasi sidebar. Semua tautan selalu tampil; grup menjadi section.
const svgProps = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
};

function IconDashboard({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 1-1.06 1.06l-.9-.9V19.5a2.25 2.25 0 0 1-2.25 2.25h-2.25a.75.75 0 0 1-.75-.75v-3.75a.75.75 0 0 0-.75-.75h-2.25a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H6.75A2.25 2.25 0 0 1 4.5 19.5v-6.81l-.9.9a.75.75 0 0 1-1.06-1.06l8.69-8.69Z" />
    </svg>
  );
}

function IconApproval({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path
        fillRule="evenodd"
        d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconAttendance({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path
        fillRule="evenodd"
        d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3a.75.75 0 0 1 1.5 0v1.5h.75a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3v-12a3 3 0 0 1 3-3h.75V3a.75.75 0 0 1 .75-.75Zm13.5 9H3.75v8.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V11.25Z"
        clipRule="evenodd"
      />
      <path d="M15.53 13.47a.75.75 0 0 1 0 1.06l-3.75 3.75a.75.75 0 0 1-1.06 0l-1.875-1.875a.75.75 0 1 1 1.06-1.06l1.345 1.345 3.22-3.22a.75.75 0 0 1 1.06 0Z" />
    </svg>
  );
}

function IconMonitor({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M4 6.75A2.75 2.75 0 016.75 4h10.5A2.75 2.75 0 0120 6.75v6.5A2.75 2.75 0 0117.25 16H6.75A2.75 2.75 0 014 13.25v-6.5ZM5.5 18.25A.75.75 0 016.25 17.5h11.5a.75.75 0 010 1.5H6.25a.75.75 0 01-.75-.75Z" />
    </svg>
  );
}

function IconUsers({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M16 11c1.657 0 3-1.79 3-4s-1.343-4-3-4-3 1.79-3 4 1.343 4 3 4zM8 11c1.657 0 3-1.79 3-4S9.657 3 8 3 5 4.79 5 7s1.343 4 3 4zm0 2c-2.761 0-5 2.239-5 5v2h10v-2c0-2.761-2.239-5-5-5zm8 0c-.686 0-1.337.116-1.938.328 1.175.923 1.938 2.34 1.938 3.922v2h6v-2c0-2.761-2.239-5-6-5z" />
    </svg>
  );
}

function IconLecturer({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M12 2.25a.75.75 0 0 1 .36.09l8 4a.75.75 0 0 1 0 1.32l-8 4a.75.75 0 0 1-.72 0l-8-4a.75.75 0 0 1 0-1.32l8-4a.75.75 0 0 1 .36-.09Z" />
      <path d="M5.25 10.5v3.379a3 3 0 0 0 1.318 2.493l4.5 3a3 3 0 0 0 3.864-.45l.068-.068a3 3 0 0 0 .75-1.992V10.5l-4.5 2.25a2.25 2.25 0 0 1-2.016 0L5.25 10.5Z" />
    </svg>
  );
}

function IconClass({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M3.75 5.25A2.25 2.25 0 016 3h12a2.25 2.25 0 012.25 2.25V15A2.25 2.25 0 0118 17.25H6A2.25 2.25 0 013.75 15V5.25ZM6 18.75a.75.75 0 000 1.5h12a.75.75 0 000-1.5H6Z" />
    </svg>
  );
}

function IconProfile({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path
        fillRule="evenodd"
        d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0v.75a.75.75 0 0 1-.75.75h-13.5a.75.75 0 0 1-.75-.75v-.75Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconReport({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M6.25 3A2.25 2.25 0 004 5.25v13.5A2.25 2.25 0 006.25 21h8.5A2.25 2.25 0 0017 18.75V9.5l-5.5-6.5H6.25ZM7 7.75A.75.75 0 017.75 7h3.5a.75.75 0 010 1.5h-3.5A.75.75 0 017 7.75Zm0 4a.75.75 0 01.75-.75h6.5a.75.75 0 010 1.5h-6.5A.75.75 0 017 11.75Zm0 4a.75.75 0 01.75-.75h6.5a.75.75 0 010 1.5h-6.5A.75.75 0 017 15.75Z" />
    </svg>
  );
}

function IconChecklist({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path
        fillRule="evenodd"
        d="M7.5 4.5A2.25 2.25 0 0 1 9.75 2.25h2.25A2.25 2.25 0 0 1 14.25 4.5v.75h.877A3.375 3.375 0 0 1 18.5 8.625v9.375a3 3 0 0 1-3 3H6.75a3 3 0 0 1-3-3V8.625A3.375 3.375 0 0 1 7.05 5.25h.45V4.5ZM9 4.5v.75h4.5V4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75Zm5.78 6.97a.75.75 0 1 0-1.06-1.06l-3.22 3.22-1.345-1.345a.75.75 0 1 0-1.06 1.06l1.875 1.875a.75.75 0 0 0 1.06 0l3.75-3.75Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function IconHistory({ className }) {
  return (
    <svg {...svgProps} className={className}>
      <path d="M12 2.25a9.75 9.75 0 1 0 9.75 9.75.75.75 0 0 0-1.5 0A8.25 8.25 0 1 1 12 3.75c2.28 0 4.36.93 5.86 2.43l-1.45.03a.75.75 0 0 0 .03 1.5l3.25-.07a.75.75 0 0 0 .73-.75l-.07-3.25a.75.75 0 1 0-1.5.03l.03 1.36A9.71 9.71 0 0 0 12 2.25Z" />
      <path d="M11.25 7.5a.75.75 0 0 1 1.5 0v4.19l2.72 2.72a.75.75 0 1 1-1.06 1.06l-2.9-2.9a.75.75 0 0 1-.26-.57V7.5Z" />
    </svg>
  );
}

export const adminNav = [
  { type: "link", label: "Dashboard", to: "/dashboard_admin", icon: IconDashboard },
  {
    type: "link",
    label: "Persetujuan",
    to: "/admin/persetujuan",
    icon: IconApproval,
    pendingBadge: true,
  },
  { type: "link", label: "BAP Gaji", to: "/admin/bap", icon: IconReport, hint: "Rekap BAP Gaji" },
  { type: "link", label: "Absensi", to: "/admin/absensi", icon: IconAttendance },
  { type: "section", label: "Laboratorium" },
  { type: "link", label: "Lab 609", to: "/admin/lab/609", icon: IconMonitor, hint: "Laboratorium · Lab 609" },
  { type: "link", label: "Lab 610", to: "/admin/lab/610", icon: IconMonitor, hint: "Laboratorium · Lab 610" },
  { type: "section", label: "Manajemen" },
  { type: "link", label: "Daftar Asisten", to: "/daftar_asisten", icon: IconUsers },
  { type: "link", label: "Data Dosen", to: "/admin/dosen", icon: IconLecturer },
  { type: "link", label: "Data Kelas", to: "/admin/kelas", icon: IconClass },
  { type: "link", label: "Profile", to: "/profile", icon: IconProfile },
];

export const asistenNav = [
  { type: "link", label: "Dashboard", to: "/dashboard_asisten", icon: IconDashboard },
  { type: "section", label: "Perangkat" },
  { type: "link", label: "Lab 609", to: "/perangkat/609", icon: IconMonitor, hint: "Perangkat · Lab 609" },
  { type: "link", label: "Lab 610", to: "/perangkat/610", icon: IconMonitor, hint: "Perangkat · Lab 610" },
  { type: "section", label: "Laporan" },
  {
    type: "link",
    label: "Pelaporan Saya",
    to: "/pelaporan-saya",
    icon: IconHistory,
    hint: "Semua laporan Anda",
  },
  { type: "link", label: "Lab 609", to: "/lab/609", icon: IconReport, hint: "Laporan · Lab 609" },
  { type: "link", label: "Lab 610", to: "/lab/610", icon: IconReport, hint: "Laporan · Lab 610" },
  { type: "link", label: "Absen", to: "/absen", icon: IconChecklist },
  { type: "link", label: "BAP Saya", to: "/bap", icon: IconReport, hint: "BAP Saya" },
  { type: "link", label: "Profile", to: "/profile", icon: IconProfile },
];
