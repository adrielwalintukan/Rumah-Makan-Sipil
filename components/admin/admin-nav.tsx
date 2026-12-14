"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  History,
  LogOut,
  MoreHorizontal,
  QrCode,
  Settings,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";

interface AdminNavProps {
  userEmail?: string;
  storeName?: string;
}

type NavLink = { label: string; short: string; href: string; icon: LucideIcon; exact?: boolean };

const LINKS: NavLink[] = [
  { label: "Pesanan Live", short: "Pesanan", href: "/admin", icon: UtensilsCrossed, exact: true },
  { label: "Kelola Menu", short: "Menu", href: "/admin/menu", icon: BookOpen },
  { label: "Riwayat Pesanan", short: "Riwayat", href: "/admin/riwayat", icon: History },
  { label: "Laporan", short: "Laporan", href: "/admin/laporan", icon: BarChart3 },
  { label: "Catatan Keuangan", short: "Keuangan", href: "/admin/keuangan", icon: Wallet },
  { label: "Poster QR", short: "Poster QR", href: "/admin/qr", icon: QrCode },
  { label: "Pengaturan Toko", short: "Pengaturan", href: "/admin/pengaturan", icon: Settings },
];
/** Tab bawah HP/tablet (design-system §7); sisanya dibuka lewat "Lainnya". */
const TAB_HREFS = ["/admin", "/admin/menu", "/admin/keuangan"];

const isActive = (pathname: string, l: NavLink) => (l.exact ? pathname === l.href : pathname.startsWith(l.href));

/** Tanda merek: huruf pertama nama toko dalam Fraunces di kotak hijau tua. */
function BrandMark({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-xl bg-green-900 font-display font-extrabold text-cream-50 ${className}`}
    >
      {name.trim().charAt(0).toUpperCase() || "S"}
    </span>
  );
}

/**
 * Navigasi dashboard (design-system §7): sidebar kiri di ≥ 1024 px; di bawahnya bar atas ringkas +
 * tab bawah (Pesanan, Menu, Keuangan, Lainnya). Keluar ada di sidebar dan panel Lainnya, bukan di bar
 * atas, agar tidak tertekan tanpa sengaja saat tangan sibuk.
 */
export function AdminNav({ userEmail, storeName = "Rumah Makan Sipil" }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  };

  const tabs = LINKS.filter((l) => TAB_HREFS.includes(l.href));
  const moreLinks = LINKS.filter((l) => !TAB_HREFS.includes(l.href));
  const moreActive = moreLinks.some((l) => isActive(pathname, l));

  const logoutButton = (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-danger transition-colors hover:bg-danger-bg disabled:opacity-60"
    >
      <LogOut className="size-5 shrink-0" aria-hidden />
      {isLoggingOut ? "Sedang keluar…" : "Keluar"}
    </button>
  );
  const storeLink = (
    <a
      href="/"
      target="_blank"
      rel="noopener"
      className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink-600 transition-colors hover:bg-cream-100 hover:text-ink-900"
    >
      <ExternalLink className="size-5 shrink-0" aria-hidden />
      Lihat halaman pelanggan
    </a>
  );

  return (
    <>
      {/* Bar atas HP & tablet (< 1024 px) */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark name={storeName} className="size-9 text-lg" />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-base font-bold text-green-900">{storeName}</p>
            <p className="text-xs text-ink-600">Dashboard pemilik</p>
          </div>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener"
          aria-label="Lihat halaman pelanggan"
          className="inline-flex size-11 items-center justify-center rounded-full text-ink-600 transition-colors hover:bg-cream-100 hover:text-ink-900"
        >
          <ExternalLink className="size-5" aria-hidden />
        </a>
      </header>

      {/* Sidebar desktop (≥ 1024 px) */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-line lg:bg-white">
        <div className="flex h-18 items-center gap-3 px-5">
          <BrandMark name={storeName} className="size-10 text-xl" />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-display text-base font-bold text-green-900">{storeName}</p>
            <p className="text-xs text-ink-600">Dashboard pemilik</p>
          </div>
        </div>

        <nav aria-label="Navigasi admin" className="flex-1 overflow-y-auto px-3 py-3">
          <ul className="flex flex-col gap-1">
            {LINKS.map((item) => {
              const active = isActive(pathname, item);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors ${
                      active ? "text-green-900" : "text-ink-600 hover:bg-cream-100 hover:text-ink-900"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-sidebar-active"
                        aria-hidden
                        className="absolute inset-0 rounded-xl bg-green-100"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    )}
                    <Icon className={`relative size-5 shrink-0 ${active ? "text-green-700" : ""}`} aria-hidden />
                    <span className="relative">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-1 border-t border-line p-3">
          {storeLink}
          {userEmail && (
            <p className="truncate px-3 pt-2 text-xs text-ink-600" title={userEmail}>
              {userEmail}
            </p>
          )}
          {logoutButton}
        </div>
      </aside>

      {/* Tab bawah HP & tablet (< 1024 px) */}
      <nav
        aria-label="Navigasi mobile admin"
        className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-4 px-2">
          {tabs.map((tab) => {
            const active = isActive(pathname, tab);
            return (
              <TabItem key={tab.href} href={tab.href} label={tab.short} icon={tab.icon} active={active} />
            );
          })}
          <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
            <TabItem label="Lainnya" icon={MoreHorizontal} active={moreActive} expanded={moreOpen} onClick={() => setMoreOpen(true)} />
            <SheetContent
              side="bottom"
              aria-describedby={undefined}
              className="gap-0 rounded-t-3xl px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-sheet"
            >
              <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
              <SheetTitle className="mb-2 px-3 font-display text-lg text-green-900">Menu lainnya</SheetTitle>
              <ul className="flex flex-col gap-1">
                {moreLinks.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item);
                  return (
                    <li key={item.href}>
                      <SheetClose asChild>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-base font-semibold transition-colors ${
                            active ? "bg-green-100 text-green-900" : "text-ink-900 hover:bg-cream-100"
                          }`}
                        >
                          <Icon className={`size-5 shrink-0 ${active ? "text-green-700" : "text-ink-600"}`} aria-hidden />
                          {item.label}
                        </Link>
                      </SheetClose>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex flex-col gap-1 border-t border-line pt-3">
                {storeLink}
                {userEmail && <p className="truncate px-3 pt-1 text-xs text-ink-600">Masuk sebagai {userEmail}</p>}
                {logoutButton}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </>
  );
}

function TabItem({
  label,
  icon: Icon,
  active,
  href,
  expanded,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  active: boolean;
  href?: string;
  expanded?: boolean;
  onClick?: () => void;
}) {
  const inner = (
    <>
      <span className="relative flex h-8 w-14 items-center justify-center">
        {active && (
          <motion.span
            layoutId="admin-tab-active"
            aria-hidden
            className="absolute inset-0 rounded-full bg-green-100"
            transition={{ type: "spring", stiffness: 500, damping: 40 }}
          />
        )}
        <Icon className={`relative size-5 ${active ? "text-green-700" : ""}`} aria-hidden />
      </span>
      <span className="text-xs leading-none">{label}</span>
    </>
  );
  const className = `flex flex-col items-center justify-center gap-1 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:outline-none ${
    active ? "font-bold text-green-900" : "font-medium text-ink-600 hover:text-ink-900"
  }`;
  return href ? (
    <Link href={href} aria-current={active ? "page" : undefined} className={className}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-haspopup="dialog" aria-expanded={expanded} className={className}>
      {inner}
    </button>
  );
}
