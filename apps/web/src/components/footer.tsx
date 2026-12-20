import Link from "next/link";
import { Phone, ArrowUpRight } from "lucide-react";
import { publicGet } from "@/lib/api";
import { SHOP_NAME } from "@/lib/format";
import { Brand } from "./brand";

export async function Footer() {
  const s = await publicGet<{ shopName: string; shopPhone: string }>("/settings/public", 60).catch(() => null);
  return (
    <footer className="mt-16 border-t border-line bg-[#f7ede7]">
      <div className="mx-auto max-w-[1248px] px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-7 py-12 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 md:col-span-1">
            <Link href="/">
              <Brand />
            </Link>
            <p className="mt-4 max-w-64 text-sm text-muted">Teri va soch parvarishi, makiyaj hamda iforlar bir joyda.</p>
          </div>
          <div className="flex flex-col items-start gap-2 text-sm">
            <h2 className="label-xs mb-2">Do‘kon</h2>
            <Link href="/catalog">Katalog</Link>
            <Link href="/catalog?new=1">Yangiliklar</Link>
            <Link href="/catalog?featured=1">Mashhur</Link>
          </div>
          <div className="flex flex-col items-start gap-2 text-sm">
            <h2 className="label-xs mb-2">Xaridlar</h2>
            <Link href="/cart">Savat</Link>
            <Link href="/orders">Buyurtmalarim</Link>
            <Link href="/profile">Profilim</Link>
          </div>
          <div className="col-span-2 space-y-3 md:col-span-1">
            <h2 className="label-xs">Yordam</h2>
            {s?.shopPhone && (
              <a href={`tel:${s.shopPhone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-2 text-base font-medium">
                <Phone className="size-4" />
                {s.shopPhone}
              </a>
            )}
            <Link href="/#qanday" className="inline-flex items-center gap-1 text-sm">
              Buyurtma berish tartibi <ArrowUpRight className="size-4" />
            </Link>
          </div>
        </div>
        <p className="border-t border-line py-5 text-xs text-muted">
          © {new Date().getFullYear()} {s?.shopName || SHOP_NAME}
        </p>
      </div>
    </footer>
  );
}
