"use client";

import { Suspense, useState } from "react";
import { useRequireAuth } from "@/lib/use-require-auth";
import { api } from "@/lib/api";
import { useAction } from "@/lib/hooks";
import { fullName } from "@/lib/format";
import { Button, Alert, Field, Input, PageLoader, useToast, LinkButton } from "@/components/ui";
import type { User } from "@/lib/types";

function Profile() {
  const { user, reload, isStaff } = useRequireAuth();
  const save = useAction();
  const toast = useToast();
  const [phone, setPhone] = useState<string>();
  const [notify, setNotify] = useState<boolean>();
  if (!user) return <PageLoader />;
  return (
    <div className="mx-auto max-w-lg py-12">
      <p className="label-xs">Shaxsiy profil</p>
      <h1 className="shop-title mb-6">{fullName(user)}</h1>
      <form
        className="space-y-5 rounded-2xl border border-line bg-card p-6"
        onSubmit={async (e) => {
          e.preventDefault();
          const result = await save.run(() =>
            api<User>("/me", { method: "PATCH", body: { phone: phone?.trim(), notificationsEnabled: isStaff ? notify : undefined } }),
          );
          if (result) {
            await reload();
            setPhone(undefined);
            setNotify(undefined);
            toast("Profil saqlandi");
          }
        }}
      >
        <Field label="Telefon" hint="Buyurtma berishda avtomatik to‘ldiriladi" error={save.fields.phone}>
          <Input
            type="tel"
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            maxLength={30}
            value={phone ?? user.phone ?? ""}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Field>
        {isStaff && (
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="size-4 accent-accent"
              checked={notify ?? user.notificationsEnabled}
              onChange={(e) => setNotify(e.target.checked)}
            />
            Yangi buyurtmalar haqida Telegram xabarlari
          </label>
        )}
        {save.error && <Alert>{save.error}</Alert>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={save.busy}>
            Saqlash
          </Button>
          <LinkButton href="/orders" variant="secondary">
            Buyurtmalarim
          </LinkButton>
        </div>
      </form>
    </div>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Profile />
    </Suspense>
  );
}
