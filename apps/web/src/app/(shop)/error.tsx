"use client";

import { LinkButton, Button } from "@/components/ui";

export default function ShopError({ reset }: { reset: () => void }) {
  return (
    <div className="py-24 text-center">
      <h1 className="shop-title">Sahifani yuklab bo‘lmadi</h1>
      <p className="mb-6 mt-3 text-muted">Internet aloqasini tekshirib, yana urinib ko‘ring.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Qayta urinish</Button>
        <LinkButton variant="secondary" href="/">
          Bosh sahifa
        </LinkButton>
      </div>
    </div>
  );
}
