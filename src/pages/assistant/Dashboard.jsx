import React from "react";
import { Link } from "react-router-dom";
import jadwalImg from "@/assets/images/jadwal.png";
import {
  PRAKTIKUMS,
  labPath,
  perangkatPath,
} from "@/features/praktikum/constants";

const PRAKTIKUM_NAMES = Object.values(PRAKTIKUMS)
  .map((v) => v.name)
  .join(", ");

export default function DashboardAsisten() {
  return (
    <div className="app-page relative w-full overflow-x-hidden">
      {/* === FULL BLACK BACKGROUND === */}
      <div className="fixed inset-0 -z-50 bg-slate-950" />

      {/* Page container */}
      <div className="mx-auto w-full max-w-4xl px-4 py-6 text-slate-100">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Dashboard Asisten
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-400">
            Selamat datang 👋 — Pilih laboratorium untuk melakukan pelaporan
          </p>
        </div>

        {/* PERANGKAT LABORATORIUM */}
        <section className="mt-2">
          <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
            PERANGKAT LABORATORIUM
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <CardPerangkat
              lab="LAB-609"
              to={perangkatPath("609")}
              subtitle="Hardware & Praktikum"
              tone="blue"
            />
            <CardPerangkat
              lab="LAB-610"
              to={perangkatPath("610")}
              subtitle="Hardware & Praktikum"
              tone="cyan"
            />
          </div>
        </section>

        {/* PELAPORAN */}
        <section className="mt-8">
          <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
            PELAPORAN PERANGKAT LABORATORIUM
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <QuickAction
              to={labPath("609")}
              title="LAB-609"
              desc={`Kelas praktikum: ${PRAKTIKUM_NAMES}`}
              badge="Hardware"
            />
            <QuickAction
              to={labPath("610")}
              title="LAB-610"
              desc={`Kelas praktikum: ${PRAKTIKUM_NAMES}`}
              tone="secondary"
              badge="Hardware"
            />
          </div>
        </section>

        {/* JADWAL */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-3 text-center">
            Jadwal
          </h2>
          <div className="flex justify-center">
            <img
              src={jadwalImg}
              alt="Jadwal"
              className="w-full max-w-3xl rounded-2xl border border-hairline/10 object-contain"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---------------- Components ---------------- */

function QuickAction({ to, title, desc, tone = "primary", badge }) {
  const tones = {
    primary:
      "bg-gradient-to-br from-blue-600 to-indigo-600 text-white hover:shadow-lg",
    secondary:
      "bg-gradient-to-br from-sky-500 to-cyan-500 text-white hover:shadow-lg",
    outline:
      "bg-slate-900/70 text-slate-100 border border-hairline/10 hover:bg-slate-900",
  };

  return (
    <Link
      to={to}
      role="button"
      className={`group w-full rounded-2xl p-5 transition transform hover:-translate-y-0.5 ${tones[tone]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold leading-tight">{title}</h3>
          <p className="mt-1 text-sm opacity-90">{desc}</p>
        </div>
        {badge && (
          <span className="rounded-full bg-hairline/20 px-2.5 py-1 text-xs font-semibold tracking-wide">
            {badge}
          </span>
        )}
      </div>
      <div className="mt-4 inline-flex items-center gap-2 text-sm opacity-90">
        <span className="underline decoration-white/40 group-hover:decoration-white">
          Buka
        </span>
        <svg
          className="size-4 translate-x-0 group-hover:translate-x-0.5 transition-transform"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 17L17 7M17 7H9M17 7v8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </Link>
  );
}

/* CardPerangkat tanpa jumlah, kontras di hitam */
function CardPerangkat({ lab, to, subtitle, tone = "blue" }) {
  const toneGrad =
    tone === "cyan"
      ? "from-cyan-500 to-sky-500"
      : tone === "indigo"
      ? "from-indigo-500 to-purple-500"
      : "from-blue-600 to-indigo-600";

  return (
    <Link
      to={to}
      role="button"
      className="group block w-full rounded-2xl border border-hairline/10 bg-slate-900/70 backdrop-blur shadow-sm hover:shadow-md transition overflow-hidden"
    >
      <div className={`h-2 w-full bg-gradient-to-r ${toneGrad}`} />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">{lab}</h3>
            {subtitle && (
              <p className="text-xs mt-0.5 text-slate-400">{subtitle}</p>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-hairline/10 group-hover:bg-slate-800 transition">
            Buka
            <svg
              className="size-3.5 translate-x-0 group-hover:translate-x-0.5 transition-transform"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M7 17L17 7M17 7H9M17 7v8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
