"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { fullName } from "@/lib/format";
import { Brand } from "./brand";

const navigation = [
  ["/catalog", "Katalog"],
  ["/catalog?new=1", "Yangiliklar"],
  ["/catalog?featured=1", "Mashhur"],
  ["/#qanday", "Qanday buyurtma beraman?"],
];

export function Header() {
  const { user, loading, isStaff, logout } = useAuth();
  const { items } = useCart();
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const pathname = usePathname();
  const [open, setOpen] = useState<"nav" | "account" | null>(null);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, []);

  const login = "/login?next=" + encodeURIComponent(pathname === "/login" ? "/" : pathname);
  return (
    <header
      ref={ref}
      className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-lg"
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(null);
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1248px] items-center justify-between gap-1 px-3 sm:h-20 sm:px-6">
        <button
          aria-expanded={open === "nav"}
          onClick={() => setOpen(open === "nav" ? null : "nav")}
          aria-label="Menyu"
          className="nav-icon -ml-2 lg:hidden"
        >
          {open === "nav" ? <X /> : <Menu />}
        </button>
        <Link href="/" className="mr-auto min-w-0 lg:mr-0">
          <Brand className="w-[clamp(116px,38vw,186px)]" />
        </Link>
        <nav aria-label="Asosiy" className="hidden items-center gap-8 text-sm font-medium lg:flex">
          {navigation.map(([url, title]) => (
            <Link key={url} href={url} className="transition-colors hover:text-accent">
              {title}
            </Link>
          ))}
        </nav>
        <div className="relative flex shrink-0 items-center sm:gap-2">
          <Link href="/catalog?focus=search" aria-label="Qidirish" className="nav-icon">
            <Search />
          </Link>
          {user ? (
            <button
              onClick={() => setOpen(open === "account" ? null : "account")}
              aria-label="Profil menyusi"
              aria-expanded={open === "account"}
              className="nav-icon"
            >
              <UserRound />
            </button>
          ) : (
            <Link href={login} aria-label="Kirish" className="nav-icon sm:w-auto sm:gap-2 sm:px-3">
              <UserRound />
              <span className="hidden text-sm font-medium sm:inline">{loading ? "…" : "Kirish"}</span>
            </Link>
          )}
          <Link href="/cart" className="nav-icon relative" aria-label={`Savat, ${count} dona`}>
            <ShoppingBag />
            {count > 0 && (
              <span className="absolute -right-1 top-0 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] font-semibold leading-4 text-white">
                {count}
              </span>
            )}
          </Link>
          {user && open === "account" && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-line bg-card p-2 shadow-xl">
              <p className="truncate border-b border-line px-3 py-2 font-semibold">{fullName(user)}</p>
              <Link href="/profile" className="menu-row">
                Profilim
              </Link>
              <Link href="/orders" className="menu-row">
                Buyurtmalarim
              </Link>
              {isStaff && (
                <Link href="/admin" className="menu-row">
                  Admin panel
                </Link>
              )}
              <button
                onClick={async () => {
                  setOpen(null);
                  await logout();
                }}
                className="menu-row w-full text-left text-bad"
              >
                Chiqish
              </button>
            </div>
          )}
        </div>
      </div>
      {open === "nav" && (
        <nav aria-label="Mobil" className="absolute inset-x-0 top-full border-y border-line bg-card p-4 shadow-lg lg:hidden">
          {navigation.map(([url, title]) => (
            <Link key={url} href={url} className="menu-row">
              {title}
            </Link>
          ))}
          <Link href="/orders" className="menu-row">
            Buyurtmalarim
          </Link>
          {isStaff && (
            <Link href="/admin" className="menu-row">
              Admin panel
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
