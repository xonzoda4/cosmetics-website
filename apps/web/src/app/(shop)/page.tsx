import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { publicGet } from "@/lib/api";
import type { Category, Page, ProductCard as Card } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { LinkButton } from "@/components/ui";

export const dynamic = "force-dynamic";

const steps = [
  ["01", "Tanlang", "Mahsulotning rangi, hajmi va sonini tanlang. Telegram orqali kiring."],
  ["02", "To‘lang", "Ko‘rsatilgan kartaga pul o‘tkazing va chek rasmini yuklang."],
  ["03", "Qabul qiling", "Chek tekshirilgach, buyurtmangiz jo‘natiladi. Har bosqichda Telegram orqali xabar olasiz."],
];

export default async function Home() {
  const [cats, featured, fresh, all] = await Promise.all([
    publicGet<{ items: Category[] }>("/categories").catch(() => ({ items: [] as Category[] })),
    publicGet<Page<Card>>("/products?featured=1&limit=4").catch(() => null),
    publicGet<Page<Card>>("/products?new=1&limit=4").catch(() => null),
    publicGet<Page<Card>>("/products?limit=4").catch(() => null),
  ]);

  return (
    <>
      <section className="mb-8 mt-4 grid items-center overflow-hidden rounded-[22px] bg-[#f7e8df] sm:mt-6 md:mb-12 md:grid-cols-[0.93fr_1.07fr]">
        <div className="px-6 py-8 md:px-8 lg:px-14 lg:py-12">
          <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.17em] text-accent">
            <span className="h-px w-7 bg-current" />
            Parvarish va makiyaj
          </p>
          <h1 className="mt-5 font-serif text-[clamp(2.6rem,5.25vw,4.3rem)] font-semibold leading-[0.98] tracking-[-0.035em]">
            Sizga mos
            <br />
            <em className="font-medium text-accent">kundalik parvarish</em>
          </h1>
          <p className="mt-5 max-w-sm font-sans text-[15px] leading-6 text-[#574941]">
            Teri va soch parvarishidan sevimli lab bo‘yog‘ingizgacha — o‘zingizga mos vositalarni tanlang.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <LinkButton href="/catalog" size="lg">
              Katalogni ko‘rish <ArrowRight className="size-4" />
            </LinkButton>
          </div>
        </div>
        <img
          src="/beauty.webp"
          fetchPriority="high"
          width="1536"
          height="1024"
          alt="Yuz kremi, serum va lab bo‘yog‘i"
          className="h-full w-full object-cover md:min-h-96"
        />
      </section>

      {!all && !featured && !fresh && (
        <div role="alert" className="mb-8 border border-line bg-card p-5 text-center">
          Mahsulotlarni yuklab bo‘lmadi.{" "}
          <a href="/" className="underline">
            Qayta urinish
          </a>
        </div>
      )}

      {cats.items.length > 0 && (
        <section className="pb-10 sm:pb-14">
          <SectionTitle title="Kategoriyalar" href="/catalog" />
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cats.items.map((c) => (
              <Link
                key={c.id}
                href={`/catalog?category=${c.slug}`}
                className="group relative flex flex-col items-start gap-3 overflow-hidden rounded-2xl bg-[#f8f1ed] p-4 transition-colors hover:bg-accent-soft sm:flex-row sm:items-center sm:gap-4"
              >
                {c.image && (
                  <img
                    src={c.image.thumb}
                    alt=""
                    loading="lazy"
                    className="size-16 shrink-0 rounded-full object-cover transition-transform duration-300 group-hover:scale-105 sm:size-[74px]"
                  />
                )}
                <div>
                  <span className="block font-medium text-[15px]">{c.name}</span>
                  <span className="text-xs text-muted">{c.productCount} ta mahsulot</span>
                </div>
                <ArrowRight className="absolute right-4 top-5 size-4 -rotate-45 text-accent transition-transform group-hover:rotate-0 sm:hidden xl:block" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {all &&
        !featured?.items.length &&
        !fresh?.items.length &&
        (all.items.length ? (
          <section className="pb-12">
            <SectionTitle title="Mahsulotlar" href="/catalog" />
            <Grid items={all.items} />
          </section>
        ) : (
          <p className="mb-10 rounded-2xl bg-accent-soft px-6 py-5 text-center">
            Katalog tayyorlanmoqda. Tez orada mahsulotlarimizni shu yerda ko‘rishingiz mumkin.
          </p>
        ))}

      {featured && featured.items.length > 0 && (
        <section className="pb-10 sm:pb-14">
          <SectionTitle title="Mashhur" href="/catalog?featured=1" />
          <Grid items={featured.items} />
        </section>
      )}

      {fresh && fresh.items.length > 0 && (
        <section className="pb-10 sm:pb-14">
          <SectionTitle title="Yangi" href="/catalog?new=1" />
          <Grid items={fresh.items} />
        </section>
      )}

      <section id="qanday" className="scroll-mt-28 pb-10 sm:pb-14">
        <SectionTitle title="Qanday buyurtma beriladi?" />
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map(([n, t, d]) => (
            <li key={n} className="rounded-2xl bg-[#f8f1ed] p-6">
              <p className="font-serif text-[42px] leading-none font-medium text-accent">{n}</p>
              <p className="mt-3 text-base font-semibold">{t}</p>
              <p className="mt-2 text-sm text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function SectionTitle({ title, href }: { title: string; href?: string }) {
  return (
    <div className="flex items-end justify-between">
      <h2 className="font-serif text-[32px] font-semibold leading-tight tracking-tight sm:text-[40px]">{title}</h2>
      {href && (
        <Link href={href} className="shrink-0 pb-1 text-sm font-medium text-accent hover:underline">
          Hammasi →
        </Link>
      )}
    </div>
  );
}

function Grid({ items }: { items: Card[] }) {
  return (
    <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}
