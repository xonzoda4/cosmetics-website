"use client";

import Link from "next/link";
import { Plus, Clock, CheckCircle2, Truck, PackageCheck, CircleX, Wallet } from "lucide-react";
import { STATUS, money } from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/hooks";
import type { OrderStatus, OrderSummary, Page, Settings, AdminProductRow, Category } from "@/lib/types";
import { Alert, EmptyState, LinkButton, PageLoader } from "@/components/ui";
import { OrdersList, PageHeader } from "@/components/admin/bits";
import { useAdmin } from "@/components/admin/shell";

const icons = { waiting: Clock, confirmed: CheckCircle2, shipping: Truck, delivered: PackageCheck, rejected: CircleX };

const ORDER: OrderStatus[] = ["waiting", "confirmed", "shipping", "delivered", "rejected"];

function Setup() {
  const { user } = useAuth();
  const enabled = user?.role === "owner";
  const settings = useApi<Settings>(enabled ? "/admin/settings" : null);
  const cats = useApi<{ items: Category[] }>(enabled ? "/admin/categories" : null);
  const products = useApi<Page<AdminProductRow>>(enabled ? "/admin/products?status=active&limit=1" : null);
  if (!enabled || !settings.data || !cats.data || !products.data) return null;
  const steps = [
    !settings.data.cardNumber && ["To‘lov kartasini kiriting", "/admin/settings"],
    !settings.data.shopPhone && ["Aloqa telefonini kiriting", "/admin/settings"],
    !cats.data.items.some((c) => c.isActive) && ["Faol kategoriya yarating", "/admin/categories"],
    !products.data.total && ["Birinchi mahsulotni sotuvga qo‘ying", "/admin/products/new"],
  ].filter((s): s is string[] => !!s);
  if (!steps.length) return null;
  return (
    <section className="mb-6 rounded-2xl border border-line bg-card p-5">
      <h2 className="mb-3 text-base font-semibold">Do‘konni ishga tayyorlash</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {steps.map(([label, path]) => (
          <li key={label}>
            <Link href={path} className="text-accent hover:underline">
              {label} →
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Dashboard() {
  const { stats } = useAdmin();
  const recent = useApi<Page<OrderSummary>>("/admin/orders?status=waiting&limit=8", 15000);

  return (
    <>
      <PageHeader
        title="Boshqaruv paneli"
        sub="Umumiy ko‘rinish"
        actions={
          <LinkButton href="/admin/products/new">
            <Plus className="size-4" />
            Yangi mahsulot
          </LinkButton>
        }
      />
      <Setup />
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <Link href="/admin/orders?status=delivered" className="rounded-2xl bg-[#672f3a] p-6 text-white">
          <p className="flex items-center gap-2 text-sm">
            <Wallet className="size-5" />
            Yetkazilgan buyurtmalar summasi
          </p>
          <p className="mt-4 text-2xl font-semibold sm:text-3xl">{stats ? money(stats.deliveredAmount) : "–"}</p>
        </Link>
        <Link href="/admin/orders" className="rounded-2xl bg-accent-soft p-6">
          <p className="text-sm text-accent">Jami buyurtmalar</p>
          <p className="mt-4 text-2xl font-semibold sm:text-3xl">{stats ? Object.values(stats.counts).reduce((n, v) => n + v, 0) : "–"}</p>
        </Link>
      </div>

      {stats && stats.unassigned > 0 && (
        <div className="mb-6">
          <Alert kind="warn">
            <b>{stats.unassigned} ta</b> faol buyurtmani hali hech kim olmagan.{" "}
            <Link href="/admin/orders?assigned=none" className="underline underline-offset-4">
              Ko&apos;rish
            </Link>
          </Alert>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {ORDER.map((s) => {
          const Icon = icons[s];
          return (
            <Link
              key={s}
              href={`/admin/orders?status=${s}`}
              className="rounded-2xl border border-line bg-card p-4 transition-colors hover:border-accent"
            >
              <p className="flex items-center justify-between gap-1 text-[13px] font-medium">
                {STATUS[s].label}
                <Icon className={`size-4 shrink-0 ${STATUS[s].tone}`} />
              </p>
              <p className={`mt-2 text-[32px] font-semibold leading-none ${STATUS[s].tone}`}>{stats ? stats.counts[s] : "–"}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-lg font-semibold">Kutilayotgan buyurtmalar</h2>
          <Link href="/admin/orders" className="shrink-0 text-sm text-accent hover:underline">
            Hammasi →
          </Link>
        </div>
        {recent.loading && !recent.data ? (
          <PageLoader />
        ) : recent.error ? (
          <Alert>{recent.error}</Alert>
        ) : recent.data && recent.data.items.length > 0 ? (
          <OrdersList items={recent.data.items} />
        ) : (
          <EmptyState title="Yangi buyurtmalar yo'q">Yangi buyurtma kelganda Telegram&apos;da va shu yerda xabar olasiz.</EmptyState>
        )}
      </div>
    </>
  );
}
