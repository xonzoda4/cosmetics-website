"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { LinkButton, PageLoader } from "@/components/ui";

export default function CartPage() {
  const { items, ready, change } = useCart();
  if (!ready) return <PageLoader />;
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const total = items.reduce((n, i) => n + i.price * i.quantity, 0);
  if (!count)
    return (
      <div className="py-24 text-center">
        <ShoppingBag className="mx-auto size-12 text-accent" strokeWidth={1.3} />
        <h1 className="shop-title mt-4">Savatingiz bo‘sh</h1>
        <p className="mb-7 mt-2 text-muted">Katalogdan yoqqan mahsulotlaringizni tanlang.</p>
        <LinkButton href="/catalog">
          Katalogga o‘tish <ArrowRight className="size-4" />
        </LinkButton>
      </div>
    );
  return (
    <div className="py-10">
      <h1 className="shop-title">
        Savat <span className="text-accent">({count})</span>
      </h1>
      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[1fr_350px]">
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {items.map((i) => (
              <li key={i.id} className="flex gap-4 py-5">
                {i.thumb && <img src={i.thumb} alt="" className="size-20 rounded-xl object-cover sm:size-28" />}
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <Link href={`/product/${encodeURIComponent(i.slug)}`} className="text-base font-semibold hover:text-accent">
                      {i.name}
                    </Link>
                    <button
                      onClick={() => change(i.id, 0)}
                      aria-label={i.name + " — savatdan olib tashlash"}
                      className="shrink-0 p-1 text-muted hover:text-bad"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <p className="text-sm text-muted">
                    {i.label && i.label + " · "}
                    {money(i.price)}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center rounded-full border border-line bg-card">
                      <button
                        className="grid size-9 place-items-center disabled:opacity-30"
                        disabled={i.quantity <= 1}
                        onClick={() => change(i.id, i.quantity - 1)}
                        aria-label="Kamaytirish"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-7 text-center">{i.quantity}</span>
                      <button
                        className="grid size-9 place-items-center disabled:opacity-30"
                        disabled={i.quantity >= 10}
                        onClick={() => change(i.id, i.quantity + 1)}
                        aria-label="Ko‘paytirish"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <strong>{money(i.price * i.quantity)}</strong>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/catalog" className="mt-6 inline-block text-accent hover:underline">
            ← Xaridni davom ettirish
          </Link>
        </div>
        <aside className="rounded-2xl bg-accent-soft p-6">
          <p className="label-xs">Buyurtma · {count} dona</p>
          <div className="my-4 flex items-center justify-between gap-2 text-lg font-semibold">
            <span>Jami</span>
            <span>{money(total)}</span>
          </div>
          <LinkButton href="/checkout?cart=1" className="w-full">
            Rasmiylashtirish <ArrowRight className="size-4" />
          </LinkButton>
          <p className="mt-4 text-xs leading-5 text-muted">To‘lovdan oldin narxlar va ombordagi qoldiq qayta tekshiriladi.</p>
        </aside>
      </div>
    </div>
  );
}
