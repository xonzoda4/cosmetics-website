import { SHOP_NAME } from "@/lib/format";

export function Brand({ className = "w-44" }: { className?: string }) {
  if (SHOP_NAME !== "Cosmetics") return <span className="truncate font-serif text-3xl font-semibold">{SHOP_NAME}</span>;
  return <img src="/cosmetics.svg" width="318" height="64" alt="Cosmetics" className={className} />;
}
