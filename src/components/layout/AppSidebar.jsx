import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { adminNav, asistenNav } from "./navConfig";
import { useTheme } from "@/contexts/ThemeContext";
import { usePendingApprovalCount } from "@/features/praktikum/usePendingApprovalCount";
import ThemeToggle from "@/components/ui/ThemeToggle";

function Chevron({ className }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function LogoutIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16 17v-3H9v-4h7V7l5 5-5 5M14 2a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9z" />
    </svg>
  );
}

export default function AppSidebar({
  role,
  collapsed = false,
  onToggleCollapse,
  onLogout,
  loggingOut = false,
  appName,
  logoSrc = "/assets/images/logo_unikom.ico",
}) {
  const isAdmin = role === "admin";
  const pendingApprovalCount = usePendingApprovalCount(isAdmin);
  const items = isAdmin ? adminNav : asistenNav;
  const title = appName || (isAdmin ? "Admin AP2SC" : "Asisten AP2SC");
  const subtitle = isAdmin ? "Admin Panel" : "Hardware Management";
  const homeTo = isAdmin ? "/dashboard_admin" : "/dashboard_asisten";
  const { theme } = useTheme();
  const isLight = theme === "light";
  const shellBg = isAdmin
    ? "bg-gradient-to-b from-blue-700 to-blue-600"
    : "bg-gradient-to-b from-blue-800 to-blue-700";
  // Mode gelap memakai putih transparan di atas biru; mode terang memakai token semantik.
  const borderCls = isLight
    ? "border-line"
    : isAdmin
      ? "border-white/10"
      : "border-blue-400/20";
  const mobilePanelBg = isLight
    ? "bg-surface"
    : isAdmin
      ? "bg-blue-900/95"
      : "bg-blue-950/95";
  const mobileTopbarCls = isLight
    ? "border-line bg-surface/95"
    : `${isAdmin ? "bg-blue-700/95" : "bg-blue-800/95"} border-white/10`;

  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const toggleButtonRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(timer);
      toggleButtonRef.current?.focus?.();
    };
  }, [mobileOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => {
      if (e.matches) setMobileOpen(false);
    };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const linkBase = `relative flex min-h-[44px] items-center gap-3 rounded-xl py-2.5 text-sm font-medium visited:text-current transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 ${
    isLight
      ? "text-ink-muted hover:bg-surface-raised hover:text-ink focus-visible:ring-blue-500"
      : isAdmin
        ? "text-white/90 hover:bg-blue-600/30 hover:text-white focus-visible:ring-white/40"
        : "text-blue-100 hover:bg-blue-600/30 hover:text-white focus-visible:ring-blue-300"
  }`;
  const linkActive = isLight
    ? "bg-blue-600 text-white font-semibold shadow-sm ring-1 ring-blue-700/20"
    : "bg-blue-600/40 text-white font-semibold shadow-inner shadow-white/10 ring-1 ring-white/20";
  const footerHover = isLight ? "hover:bg-surface-raised" : "hover:bg-white/10";

  const sections = (compact) =>
    items.map((item, index) => {
      if (item.type === "section") {
        return compact ? (
          <li
            key={`section-${index}`}
            className={`my-2 border-t ${borderCls}`}
            aria-hidden="true"
          />
        ) : (
          <li
            key={`section-${index}`}
            className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            {item.label}
          </li>
        );
      }

      const Icon = item.icon;
      const accessibleLabel = item.hint || item.label;
      const badgeCount =
        isAdmin && item.pendingBadge ? pendingApprovalCount : 0;
      const badgeText = badgeCount > 99 ? "99+" : String(badgeCount);
      const navLabel =
        badgeCount > 0
          ? `${accessibleLabel}, ${badgeCount} laporan menunggu persetujuan`
          : accessibleLabel;

      return (
        <li key={item.to}>
          <NavLink
            to={item.to}
            title={compact ? navLabel : undefined}
            aria-label={compact || badgeCount > 0 ? navLabel : undefined}
            className={({ isActive }) =>
              `${linkBase} ${compact ? "justify-center px-0" : "px-3.5"} ${
                isActive ? linkActive : ""
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className={compact ? "sr-only" : "truncate"}>{item.label}</span>
            {badgeCount > 0 && (
              <span
                aria-hidden="true"
                className={
                  compact
                    ? "absolute right-1 top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white shadow-sm"
                    : "ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 px-1.5 text-[11px] font-bold leading-none text-white shadow-sm"
                }
              >
                {badgeText}
              </span>
            )}
          </NavLink>
        </li>
      );
    });

  const footerButtons = (compact, showToggle = true) => (
    <>
      <ThemeToggle
        compact={compact}
        className={`${linkBase} w-full bg-transparent ${footerHover} ${
          compact ? "px-0" : "px-3.5"
        }`}
      />

      {showToggle && onToggleCollapse && (
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          aria-controls="app-sidebar-nav"
          title={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          className={`${linkBase} w-full bg-transparent ${
            compact ? "justify-center px-0" : "px-3.5"
          } ${footerHover}`}
        >
          <Chevron
            className={`h-5 w-5 shrink-0 transition-transform ${
              collapsed ? "rotate-180" : ""
            }`}
          />
          <span className={compact ? "sr-only" : "truncate"}>
            {collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={onLogout}
        disabled={loggingOut}
        aria-busy={loggingOut ? "true" : "false"}
        className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 ${
          isLight
            ? "bg-rose-500/10 text-rose-600 hover:bg-rose-500/15 focus-visible:ring-rose-400"
            : "bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 focus-visible:ring-rose-300"
        } ${compact ? "justify-center px-0" : "px-3.5"}`}
        title={loggingOut ? "Sedang keluar" : "Logout"}
      >
        <LogoutIcon className="h-5 w-5 shrink-0" />
        <span className={compact ? "sr-only" : "truncate"}>
          {loggingOut ? "Sedang Keluar…" : "Logout"}
        </span>
      </button>
    </>
  );

  return (
    <>
      {/* Mobile topbar */}
      <nav
        className={`app-mobile-topbar fixed inset-x-0 top-0 z-40 border-b shadow-lg backdrop-blur-md md:hidden ${mobileTopbarCls}`}
      >
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link
            to={homeTo}
            className="flex items-center gap-2.5 transition active:scale-95"
          >
            <img
              src={logoSrc}
              alt="Logo"
              className={`h-8 w-8 rounded-lg object-contain p-0.5 ring-1 ${
                isLight ? "bg-white ring-line" : "bg-white/15 ring-white/25"
              }`}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <div className="flex flex-col">
              <span className="text-base font-bold leading-tight text-ink drop-shadow-sm">
                {title}
              </span>
              <span
                className={`text-[10px] leading-none ${
                  isLight ? "text-ink-muted" : "text-blue-100/80"
                }`}
              >
                {subtitle}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle
              compact
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border p-0 transition active:scale-90 focus-visible:outline-none focus-visible:ring-2 ${
                isLight
                  ? "border-line bg-surface-raised text-ink hover:bg-line focus-visible:ring-blue-500"
                  : "border-white/10 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white/40"
              }`}
            />
            <button
              ref={toggleButtonRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border p-0 transition active:scale-90 focus-visible:outline-none focus-visible:ring-2 ${
                isLight
                  ? "border-line bg-surface-raised text-ink hover:bg-line focus-visible:ring-blue-500"
                  : "border-white/10 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white/40"
              }`}
              aria-label="Buka menu"
              aria-expanded={mobileOpen}
              aria-controls="app-mobile-drawer"
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden">
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            id="app-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className={`app-mobile-drawer fixed inset-y-0 right-0 z-50 flex w-[min(18rem,85vw)] flex-col shadow-2xl ${mobilePanelBg}`}
          >
            <div className={`flex h-14 shrink-0 items-center justify-between border-b px-4 ${borderCls}`}>
              <Link
                to={homeTo}
                className="flex items-center gap-2.5"
                onClick={() => setMobileOpen(false)}
              >
                <img
                  src={logoSrc}
                  alt="Logo"
                  className={`h-8 w-8 rounded-lg object-contain p-0.5 ring-1 ${
                    isLight ? "bg-white ring-line" : "bg-white/15 ring-white/25"
                  }`}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <div className="flex flex-col">
                  <span className="text-sm font-bold leading-tight text-ink">
                    {title}
                  </span>
                  <span
                    className={`text-[10px] leading-none ${
                      isLight ? "text-ink-muted" : "text-blue-100/80"
                    }`}
                  >
                    {subtitle}
                  </span>
                </div>
              </Link>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setMobileOpen(false)}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border p-0 focus-visible:outline-none focus-visible:ring-2 ${
                  isLight
                    ? "border-line bg-surface-raised text-ink hover:bg-line focus-visible:ring-blue-500"
                    : "border-white/10 bg-white/10 text-white hover:bg-white/20 focus-visible:ring-white/40"
                }`}
                aria-label="Tutup menu"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
              <ul className="space-y-1">{sections(false)}</ul>
            </div>

            <div className={`shrink-0 space-y-1 border-t p-3 ${borderCls}`}>
              {footerButtons(false, false)}
            </div>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside
        className={`app-sidebar-safe fixed inset-y-0 left-0 z-40 hidden flex-col transition-[width] duration-200 md:flex ${
          isLight
            ? "border-r border-line bg-surface text-ink"
            : `text-white shadow-2xl ${shellBg}`
        } ${collapsed ? "w-[4.5rem]" : "w-56"}`}
      >
        <div
          className={`flex h-14 shrink-0 items-center border-b ${borderCls} ${
            collapsed ? "justify-center px-2" : "gap-3 px-4"
          }`}
        >
          <Link to={homeTo} className="flex items-center gap-3" title={title}>
            <img
              src={logoSrc}
              alt="Logo"
              className={`h-8 w-8 shrink-0 rounded-lg object-contain ring-1 ${
                isLight ? "ring-line" : "ring-white/20"
              }`}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-base font-extrabold tracking-tight">
                  {title}
                </div>
                <div
                  className={`truncate text-[10px] leading-none ${
                    isLight ? "text-ink-muted" : "text-white/60"
                  }`}
                >
                  {subtitle}
                </div>
              </div>
            )}
          </Link>
        </div>

        <nav
          id="app-sidebar-nav"
          aria-label="Navigasi utama"
          className="min-h-0 flex-1 overflow-y-auto px-2 py-3"
        >
          <ul className="space-y-1">{sections(collapsed)}</ul>
        </nav>

        <div className={`shrink-0 space-y-1 border-t ${borderCls} p-2`}>
          {footerButtons(collapsed)}
        </div>

        {!collapsed && (
          <div
            className={`shrink-0 border-t ${borderCls} px-4 py-2 text-[11px] ${
              isLight ? "text-ink-muted" : "text-white/70"
            }`}
          >
            © {new Date().getFullYear()} AP2SC. All rights reserved.
          </div>
        )}
      </aside>
    </>
  );
}
