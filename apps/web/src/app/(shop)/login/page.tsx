"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Send } from "lucide-react";
import { api, errorInfo, setSession } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { safeNext } from "@/lib/format";
import type { Tokens, User } from "@/lib/types";
import { Alert, Button, PageLoader, Spinner } from "@/components/ui";

interface Start {
  code: string;
  secret: string;
  deepLink: string;
  expiresAt: string;
}
interface Poll {
  status: "pending" | "expired" | "confirmed";
  tokens?: Tokens;
  user?: User;
}

function LoginInner() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"), "/");
  const { user, loading } = useAuth();
  const [phase, setPhase] = useState<"idle" | "starting" | "waiting" | "expired">("idle");
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);
  const req = useRef<Start | null>(null);
  const polling = useRef(false);

  useEffect(() => {
    if (!loading && user) router.replace(next);
  }, [loading, user, next, router]);

  const poll = useCallback(async () => {
    const r = req.current;
    if (!r || polling.current) return;
    polling.current = true;
    try {
      const res = await api<Poll>("/auth/telegram/poll", { body: { code: r.code, secret: r.secret }, anonymous: true });
      if (req.current !== r) return;
      setError(null);
      if (res.status === "confirmed" && res.tokens) {
        req.current = null;
        setSession(res.tokens);
        router.replace(next);
      } else if (res.status === "expired") {
        req.current = null;
        setPhase("expired");
      }
    } catch {
      if (req.current !== r) return;
      if (Date.now() >= Date.parse(r.expiresAt)) {
        req.current = null;
        setPhase("expired");
      } else {
        setError("Ulanish uzildi. Tasdiqni yana tekshiryapmiz.");
      }
    } finally {
      polling.current = false;
    }
  }, [next, router]);

  useEffect(() => {
    if (phase !== "waiting") return;
    const t = setInterval(() => void poll(), 2000);
    const vis = () => document.visibilityState === "visible" && void poll();
    document.addEventListener("visibilitychange", vis);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [phase, poll]);

  async function start() {
    setError(null);
    req.current = null;
    setPhase("starting");
    try {
      const r = await api<Start>("/auth/telegram/start", { method: "POST", anonymous: true });
      req.current = r;
      setLink(r.deepLink);
      setPhase("waiting");
      window.open(r.deepLink, "_blank", "noopener"); // may be blocked: the visible button below is the fallback
    } catch (e) {
      setError(errorInfo(e).message);
      setPhase("idle");
    }
  }

  if (loading || user) return <PageLoader />;

  return (
    <div className="mx-auto my-10 max-w-lg rounded-3xl border border-line bg-card p-6 sm:my-16 sm:p-10">
      <img src="/poppy.jpg" alt="" className="mb-4 size-20 rounded-full object-cover" />
      <h1 className="shop-title mt-2">Telegram orqali kiring</h1>
      <p className="mt-3 text-sm text-muted">Parol va ro&apos;yxatdan o&apos;tish shart emas. Buyurtma holati haqida xabarlar ham shu Telegram akkauntingizga keladi.</p>

      <ol className="mt-8 space-y-3 text-sm">
        {["Pastdagi tugmani bosing", "Telegram'da «Start» (Boshlash) tugmasini bosing", "Shu sahifaga qayting. Hisobingiz avtomatik ochiladi."].map((t, i) => (
          <li key={t} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-accent text-xs font-semibold">{i + 1}</span>
            <span className="pt-0.5">{t}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8 space-y-4">
        {error && <Alert>{error}</Alert>}
        {phase === "expired" && <Alert kind="warn">Havola muddati tugadi. Qaytadan urinib ko&apos;ring.</Alert>}

        {phase === "waiting" ? (
          <>
            <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 w-full rounded-full items-center justify-center gap-2 bg-ink px-7 text-[12px] font-medium uppercase tracking-[0.08em] text-paper hover:bg-black">
              <Send className="size-4" /> Telegram&apos;ni ochish
            </a>
            <p className="flex items-center justify-center gap-2 text-[12px] text-muted">
              <Spinner className="size-4" /> «Start» bosilishi kutilmoqda…
            </p>
            <button onClick={() => void start()} className="mx-auto block text-[12px] uppercase tracking-[0.1em] text-muted underline underline-offset-4 hover:text-ink">
              Yangi havola olish
            </button>
          </>
        ) : (
          <Button size="lg" className="w-full" loading={phase === "starting"} onClick={() => void start()}>
            <Send className="size-4" /> Telegram orqali kirish
          </Button>
        )}
      </div>
      <p className="mt-6 text-[11px] leading-relaxed text-muted">Havola 5 daqiqa amal qiladi. Profilingiz uchun Telegram ID, ism va foydalanuvchi nomidan foydalanamiz.</p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginInner />
    </Suspense>
  );
}
