"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Copy, ImagePlus, Minus, Plus } from "lucide-react";
import { api, errorInfo } from "@/lib/api";
import { useCart, type CartItem } from "@/lib/cart";
import { money } from "@/lib/format";
import { useAction, useApi } from "@/lib/hooks";
import { downscale } from "@/lib/image";
import { useRequireAuth } from "@/lib/use-require-auth";
import type { Order, PaymentInfo } from "@/lib/types";
import { Alert, Button, Field, Input, PageLoader, Skeleton, Textarea, useToast } from "@/components/ui";
import type { LatLng } from "@/components/location-picker";

const LocationPicker = dynamic(() => import("@/components/location-picker"), { ssr: false, loading: () => <Skeleton className="h-64" /> });

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

interface Receipt {
  id: string;
  preview: string;
}

function CheckoutInner() {
  const { ready, items } = useCart();
  const sp = useSearchParams();
  const fromCart = sp.get("cart") === "1";
  const id = sp.get("v");
  const quantity = clamp(Math.floor(Number(sp.get("q"))) || 1, 1, 10);
  if (!ready) return <PageLoader />;
  const lines = fromCart ? items : id ? [{ id, quantity, slug: sp.get("p") ?? "", price: 0, name: "", label: "", thumb: "" }] : [];
  return <CheckoutForm key={sp.toString()} initial={lines} fromCart={fromCart} />;
}

function CheckoutForm({ initial, fromCart }: { initial: CartItem[]; fromCart: boolean }) {
  // Freeze this order while the customer pays, even if another tab edits the cart.
  const [lines, setLines] = useState(initial);
  const cart = useCart();
  const router = useRouter();
  const toast = useToast();
  const { user, loading } = useRequireAuth();
  const qs = new URLSearchParams();
  for (const line of lines) qs.append("variantId", line.id);
  const pay = useApi<PaymentInfo>(user && lines.length ? `/payment-info?${qs}` : null);
  const submit = useAction();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [loc, setLoc] = useState<LatLng | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const file = useRef<HTMLInputElement>(null);
  const prefilled = useRef(false);
  // a field's error disappears as soon as the user edits it
  const clear = (k: string) => setErrs((e) => (e[k] ? { ...e, [k]: "" } : e));

  useEffect(() => {
    if (user && !prefilled.current) {
      prefilled.current = true;
      setName(`${user.firstName} ${user.lastName}`.trim());
      if (user.phone) setPhone(user.phone);
    }
  }, [user]);

  const card = pay.data;
  const selections = lines.map((line) => ({ line, item: card?.items?.[line.id] }));
  const unavailable = selections.some(({ item }) => !item?.maxQuantity);
  const tooMany = selections.find(({ line, item }) => item && line.quantity > item.maxQuantity);
  const priceChanged = selections.some(({ line, item }) => line.price && item && line.price !== item.price);
  const total = selections.reduce((n, { item, line }) => n + (item?.price ?? 0) * line.quantity, 0);
  const canPay = !!card?.cardNumber && !unavailable && !tooMany;
  function changeQty(id: string, quantity: number) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, quantity } : l)));
  }

  useEffect(
    () => () => {
      if (receipt) URL.revokeObjectURL(receipt.preview);
    },
    [receipt],
  );

  async function onFile(f: File | undefined) {
    if (!f || uploading || !canPay) return;
    setUploadError(null);
    setReceipt(null);
    setUploading(true);
    try {
      const blob = await downscale(f);
      const form = new FormData();
      form.append("file", blob, "receipt.jpg");
      const r = await api<{ id: string }>("/uploads/receipt", { form });
      setReceipt({ id: r.id, preview: URL.createObjectURL(blob) });
      setErrs((e) => ({ ...e, receiptFileId: "" }));
    } catch (e) {
      const info = errorInfo(e);
      setUploadError(info.fields.file ?? info.message);
    } finally {
      setUploading(false);
      if (file.current) file.current.value = "";
    }
  }

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.customerName = "Ismingizni kiriting";
    const digits = phone.replace(/\D/g, "");
    if (!(digits.length === 9 || (digits.length === 12 && digits.startsWith("998")) || (digits.length === 10 && digits.startsWith("0"))))
      e.phone = "Telefon raqamini to'liq kiriting: +998 90 123 45 67";
    if (address.trim().length < 5) e.addressText = "Manzilni to'liqroq yozing (shahar, ko'cha, uy)";
    if (!loc) e.location = "Xaritadan yetkazib berish nuqtasini belgilang";
    if (!receipt) e.receiptFileId = "To'lov chekining rasmini yuklang";
    return e;
  }

  async function onSubmit() {
    if (!canPay || uploading || submit.busy) return;
    const e = validate();
    setErrs(e);
    if (Object.keys(e).length) {
      const first = ["receiptFileId", "customerName", "phone", "addressText", "location"].find((k) => e[k]);
      document.getElementById(`f-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const order = await submit.run(() =>
      api<Order>("/orders", {
        body: {
          expectedTotal: total,
          items: lines.map(({ id, quantity }) => ({ variantId: id, quantity })),
          customerName: name.trim(),
          phone,
          addressText: address.trim(),
          lat: loc!.lat,
          lng: loc!.lng,
          receiptFileId: receipt!.id,
          comment: comment.trim(),
        },
      }),
    );
    if (order) {
      if (fromCart) cart.purchased(lines);
      toast("Buyurtma qabul qilindi");
      router.replace(`/orders/${order.id}?new=1`);
    }
  }

  if (!lines.length) {
    return (
      <div className="py-20 text-center">
        <p className="text-[13px] uppercase tracking-[0.1em]">Mahsulot tanlanmagan</p>
        <Link href="/catalog" className="mt-4 inline-block underline underline-offset-4">
          Katalogga o&apos;tish
        </Link>
      </div>
    );
  }
  if (loading || !user || (!card && !pay.error)) return <PageLoader />;
  if (!card || pay.error)
    return (
      <div className="space-y-4 py-16 text-center">
        <Alert>{pay.error || "Ombordagi qoldiqni tekshirib bo‘lmadi."}</Alert>
        <Button onClick={() => void pay.reload()}>Qayta urinish</Button>
      </div>
    );
  const back = fromCart ? "/cart" : lines[0].slug ? "/product/" + encodeURIComponent(lines[0].slug) : "/catalog";
  if (unavailable) {
    return (
      <div className="space-y-5 py-20 text-center">
        {selections
          .filter((s) => !s.item?.maxQuantity)
          .map(({ item, line }) => (
            <p key={line.id}>
              {item?.name || line.name || "Tanlangan mahsulot"} {line.label} hozir sotuvda yo‘q.
            </p>
          ))}
        <Link href={back} className="inline-block underline">
          {fromCart ? "Savatni tahrirlash" : "Orqaga qaytish"}
        </Link>
      </div>
    );
  }

  const fe = (k: string) => errs[k] || submit.fields[k] || undefined;

  return (
    <div className="py-8 sm:py-10">
      <Link href={back} className="text-[12px] uppercase tracking-[0.1em] text-muted hover:text-ink">
        ← {fromCart ? "Savatga qaytish" : "Mahsulotga qaytish"}
      </Link>
      <h1 className="shop-title mt-3">Buyurtmani rasmiylashtirish</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-12">
        <div className="space-y-8">
          {/* 1. payment */}
          <Section n="1" title="To'lov va chek">
            {priceChanged && <Alert kind="warn">Savatga qo‘shilgandan beri narx o‘zgargan. Yangi summani tekshiring.</Alert>}
            {tooMany?.item ? (
              <Alert kind="warn">
                {tooMany.item.name} ({tooMany.item.label || "asosiy variant"}) uchun faqat {tooMany.item.maxQuantity} dona mavjud.
                <div>
                  <Button className="mt-3" onClick={() => changeQty(tooMany.line.id, tooMany.item!.maxQuantity)}>
                    {tooMany.item.maxQuantity} dona tanlash
                  </Button>
                </div>
              </Alert>
            ) : !card.cardNumber ? (
              <Alert kind="warn">
                Do&apos;kon to&apos;lov ma&apos;lumotlarini hali kiritmagan. Iltimos, birozdan keyin qayta urinib ko&apos;ring yoki do&apos;kon
                bilan bog&apos;laning.
              </Alert>
            ) : (
              <div className="rounded-xl bg-accent-soft p-4">
                <p className="text-[13px]">
                  Quyidagi kartaga <b className="text-[15px]">{money(total)}</b> o&apos;tkazing:
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3">
                  <div>
                    <p className="break-words text-[15px] font-semibold tracking-[0.06em] sm:text-[18px]">{card.cardNumber}</p>
                    {card.cardHolder && <p className="mt-0.5 text-[12px] uppercase tracking-[0.1em] text-muted">{card.cardHolder}</p>}
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(card.cardNumber.replace(/\D/g, ""));
                        toast("Karta raqami nusxalandi");
                      } catch {
                        toast("Karta raqamini qo‘lda nusxalang");
                      }
                    }}
                  >
                    <Copy className="size-3.5" /> Nusxalash
                  </Button>
                </div>
                {card.paymentNote && <p className="mt-3 text-[12px] text-muted">{card.paymentNote}</p>}
              </div>
            )}

            {canPay && (
              <div id="f-receiptFileId" className="mt-5 scroll-mt-32">
                <span className="label-xs mb-1.5 block">
                  Chek rasmi <span className="text-accent">*</span>
                </span>
                <input
                  disabled={!canPay || uploading || submit.busy}
                  ref={file}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  id="receipt-input"
                  onChange={(e) => void onFile(e.target.files?.[0])}
                />
                {receipt ? (
                  <div className="flex items-center gap-4 border border-line bg-card p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={receipt.preview} alt="Chek" className="size-20 border border-line object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-ok">Chek yuklandi</p>
                      <label
                        htmlFor="receipt-input"
                        className="mt-1 inline-block cursor-pointer text-[12px] uppercase tracking-[0.1em] underline underline-offset-4 hover:text-accent"
                      >
                        Boshqa rasm tanlash
                      </label>
                      <button
                        type="button"
                        disabled={submit.busy}
                        className="mt-2 block text-xs text-bad underline underline-offset-4"
                        onClick={() => setReceipt(null)}
                      >
                        Chekni olib tashlash
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    htmlFor="receipt-input"
                    className="flex cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-ink bg-card px-4 py-9 text-center transition-colors hover:bg-ink/[0.03]"
                  >
                    <ImagePlus className="size-6" />
                    <span className="text-[12px] font-medium uppercase tracking-[0.12em]">
                      {uploading ? "Yuklanmoqda…" : "Chek rasmini tanlash"}
                    </span>
                    <span className="text-[12px] text-muted">To&apos;lov ilovasidagi skrinshot yoki chek surati (JPG, PNG)</span>
                  </label>
                )}
                {(uploadError || fe("receiptFileId")) && <p className="mt-1.5 text-[12px] text-bad">{uploadError ?? fe("receiptFileId")}</p>}
              </div>
            )}
          </Section>

          {/* 2. contact */}
          <Section n="2" title="Qabul qiluvchi">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Ism" required error={fe("customerName")}>
                <Input
                  id="f-customerName"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clear("customerName");
                  }}
                  autoComplete="name"
                  invalid={!!fe("customerName")}
                  maxLength={100}
                />
              </Field>
              <Field label="Telefon" required error={fe("phone")}>
                <Input
                  id="f-phone"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clear("phone");
                  }}
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+998 90 123 45 67"
                  invalid={!!fe("phone")}
                  maxLength={30}
                />
              </Field>
            </div>
          </Section>

          {/* 3. address */}
          <Section n="3" title="Yetkazib berish manzili">
            <div className="space-y-4">
              <Field label="Manzil" required error={fe("addressText")} hint="Shahar, tuman, ko'cha, uy va kvartira">
                <Textarea
                  id="f-addressText"
                  rows={2}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    clear("addressText");
                  }}
                  autoComplete="street-address"
                  invalid={!!fe("addressText")}
                  maxLength={300}
                />
              </Field>
              <div id="f-location" className="scroll-mt-32">
                <span className="label-xs mb-1.5 block">
                  Xaritadagi nuqta <span className="text-accent">*</span>
                </span>
                <LocationPicker
                  value={loc}
                  onChange={(v) => {
                    setLoc(v);
                    setErrs((e) => ({ ...e, location: "" }));
                  }}
                />
                {(fe("location") || fe("lat") || fe("lng")) && (
                  <p className="mt-1.5 text-[12px] text-bad">{fe("location") ?? "Joylashuvni belgilang"}</p>
                )}
              </div>
              <Field label="Izoh (ixtiyoriy)">
                <Textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Masalan: qo'ng'iroq qilib keling"
                  maxLength={500}
                />
              </Field>
            </div>
          </Section>
          <div className="border-t border-line">
            {submit.error && (
              <div className="mt-4">
                <Alert>
                  {submit.error} To‘lov qilgan bo‘lsangiz, takroran pul o‘tkazmang.{" "}
                  <Link className="underline" href="/orders">
                    Buyurtmalarni tekshirish
                  </Link>
                  {card.shopPhone && (
                    <a className="block underline" href={`tel:${card.shopPhone.replace(/[^+\d]/g, "")}`}>
                      {card.shopPhone}
                    </a>
                  )}
                </Alert>
              </div>
            )}
            {Object.keys(errs).some((k) => errs[k]) && (
              <div className="mt-4">
                <Alert>Iltimos, qizil bilan belgilangan maydonlarni to&apos;ldiring.</Alert>
              </div>
            )}
            <Button size="lg" className="mt-5 w-full" loading={submit.busy} disabled={uploading || !canPay} onClick={() => void onSubmit()}>
              Buyurtmani yuborish
            </Button>
            <p className="mt-3 text-[11px] leading-relaxed text-muted">
              Yuborgandan keyin admin chekni tekshiradi va siz bilan Telegram yoki telefon orqali bog&apos;lanadi.
            </p>
          </div>
        </div>

        {/* summary */}
        <aside className="order-first lg:order-last lg:sticky lg:top-28 lg:max-h-[calc(100dvh-9rem)] lg:self-start lg:overflow-auto">
          <div className="rounded-2xl border border-line bg-card p-5">
            <p className="label-xs">Buyurtma</p>
            {selections.map(
              ({ line, item }) =>
                item && (
                  <div key={line.id} className="mt-4 flex gap-4 border-t border-line pt-4">
                    {item.image && <img src={item.image.thumb} alt="" className="size-16 rounded-lg object-cover" />}
                    <div className="min-w-0">
                      <p className="font-medium">{item.name}</p>
                      <p className="mb-2 text-sm text-muted">
                        {item.label && item.label + " · "}
                        {money(item.price)}
                      </p>
                      <div className="inline-flex items-center rounded-full border border-line">
                        <button
                          onClick={() => changeQty(line.id, line.quantity - 1)}
                          disabled={line.quantity <= 1 || uploading || !!receipt}
                          aria-label="Kamaytirish"
                          className="grid size-9 place-items-center disabled:opacity-30"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-8 text-center">{line.quantity}</span>
                        <button
                          onClick={() => changeQty(line.id, line.quantity + 1)}
                          disabled={line.quantity >= item.maxQuantity || uploading || !!receipt}
                          aria-label="Ko‘paytirish"
                          className="grid size-9 place-items-center disabled:opacity-30"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ),
            )}
            <div className="mt-4 flex flex-wrap items-baseline justify-between border-t border-line pt-4">
              <span className="label-xs">O&apos;tkazish summasi</span>
              <span className="text-[20px] font-semibold">{money(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.14em]">
        <span className="grid size-7 place-items-center rounded-full bg-accent text-[11px] text-paper">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <CheckoutInner />
    </Suspense>
  );
}
