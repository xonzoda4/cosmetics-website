"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Brand } from "../brand";
import { LayoutDashboard, ClipboardList, ExternalLink, LogOut, Package, ScrollText, Settings as Cog, Tags, Users } from "lucide-react";
import { useHeaderless } from "./use-headerless";
import { useApi } from "@/lib/hooks";
import { useRequireAuth } from "@/lib/use-require-auth";
import { SHOP_NAME, fullName } from "@/lib/format";
import { cx } from "@/lib/cx";
import type { Stats } from "@/lib/types";
import { Alert, PageLoader, useToast } from "../ui";

interface AdminCtx {
  stats: Stats | null;
  reloadStats: () => void;
}
const Ctx = createContext<AdminCtx>({ stats: null, reloadStats: () => {} });
export const useAdmin = () => useContext(Ctx);

function beep() {
  try {
    const ac = new AudioContext();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.connect(g);
    g.connect(ac.destination);
    o.frequency.value = 880;
    g.gain.value = 0.06;
    o.onended = () => void ac.close();
    o.start();
    o.stop(ac.currentTime + 0.2);
  } catch {
    /* audio may be blocked until the first click: ignore */
  }
}

const NAV = [
  { href: "/admin", label: "Boshqaruv", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Buyurtmalar", icon: ClipboardList, badge: true },
  { href: "/admin/products", label: "Mahsulotlar", icon: Package },
  { href: "/admin/categories", label: "Kategoriyalar", icon: Tags },
  { href: "/admin/settings", label: "Sozlamalar", icon: Cog },
  { href: "/admin/admins", label: "Adminlar", icon: Users, owner: true },
  { href: "/admin/audit", label: "Jurnal", icon: ScrollText, owner: true },
];

export function AdminShell({ children }: { children: ReactNode }) {
  useHeaderless();
  const { user, loading, isStaff, logout } = useRequireAuth();
  const pathname = usePathname();
  const toast = useToast();
  const mobileNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = mobileNav.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && current) nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth)/2;
  }, [pathname, isStaff, user?.role]);
  const stats = useApi<Stats>(isStaff ? "/admin/stats" : null);
  const { reload } = stats;
  const prev = useRef<number | null>(null);

  useEffect(() => {
    if (!isStaff) return;
    const t = setInterval(() => void reload(), 15000);
    return () => clearInterval(t);
  }, [isStaff, reload]);

  useEffect(() => {
    const w = stats.data?.counts.waiting;
    if (w === undefined) return;
    if (prev.current !== null && w > prev.current) {
      toast("Yangi buyurtma keldi!");
      beep();
    }
    prev.current = w;
    document.title = `${w > 0 ? `(${w}) ` : ""}Admin | ${SHOP_NAME}`;
  }, [stats.data, toast]);

  const ctx = useMemo(() => ({ stats: stats.data, reloadStats: () => void reload() }), [stats.data, reload]);

  if (loading || !user) return <PageLoader />;
  if (!isStaff) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.12em]">Ruxsat yo&apos;q</p>
        <p className="mt-3 text-[13px] text-muted">Bu bo&apos;lim faqat adminlar uchun. Admin bo&apos;lish uchun do&apos;kon egasidan taklif havolasini so&apos;rang.</p>
        <Link href="/" className="mt-6 inline-block underline underline-offset-4">
          Bosh sahifa
        </Link>
      </div>
    );
  }

  const items = NAV.filter((n) => !n.owner || user.role === "owner");
  const waiting = stats.data?.counts.waiting ?? 0;
  const active = (href: string) => pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"));

  const nav = (row = false) => (
    <nav ref={row ? mobileNav : undefined} className={cx(row ? "relative flex gap-1 overflow-x-auto px-3 pb-2" : "flex flex-col gap-0.5 px-3")}>
      {items.map((n) => (
        <Link
          key={n.href}
          href={n.href}
          aria-current={active(n.href)?"page":undefined}
          className={cx(
            "flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
            active(n.href) ? "bg-accent text-white" : "text-muted hover:bg-accent-soft hover:text-accent",
          )}
        >
          <n.icon className="size-4" />
          {n.label}
          {n.badge && waiting > 0 && <span className="ml-auto rounded-md bg-accent-soft px-2 text-xs leading-5 text-accent">{waiting}</span>}
        </Link>
      ))}
    </nav>
  );

  return (
    <Ctx.Provider value={ctx}>
      <div className="admin-area min-h-dvh bg-paper lg:grid lg:grid-cols-[242px_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-dvh flex-col border-r border-line bg-card lg:flex">
          <div className="px-6 py-6">
            <Link href="/admin"><Brand className="w-40" /></Link>
            <p className="label-xs mt-3">Admin panel</p>
          </div>
          {nav()}
          <div className="mt-auto space-y-1 border-t border-line p-3">
            <p className="px-3 pt-2 text-[12px] font-medium">{fullName(user)}</p>
            <p className="label-xs px-3 pb-2">{user.role === "owner" ? "Do‘kon egasi" : "Admin"}</p>
            <Link href="/" className="flex items-center gap-2.5 px-3 py-2 text-[12px] uppercase tracking-[0.1em] text-muted hover:text-ink">
              <ExternalLink className="size-4" /> Saytga qaytish
            </Link>
            <button
              onClick={async () => {
                await logout();
              }}
              className="flex w-full items-center gap-2.5 px-3 py-2 text-[12px] uppercase tracking-[0.1em] text-muted hover:text-ink"
            >
              <LogOut className="size-4" /> Chiqish
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur lg:hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <Link href="/admin"><Brand className="w-36" /></Link>
              <div className="flex items-center gap-3 text-muted">
                <Link href="/" aria-label="Saytga qaytish">
                  <ExternalLink className="size-4" />
                </Link>
                <button
                  aria-label="Chiqish"
                  onClick={async () => {
                    await logout();
                  }}
                >
                  <LogOut className="size-4" />
                </button>
              </div>
            </div>
            {nav(true)}
          </header>
          <main className="mx-auto max-w-6xl px-4 py-6 lg:px-10 lg:py-9">{stats.error && <Alert>{stats.error} <button onClick={()=>void reload()} className="underline">Yangilash</button></Alert>}{children}</main>
        </div>
      </div>
    </Ctx.Provider>
  );
}
