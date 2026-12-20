"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  label: string;
  thumb: string;
  price: number;
  quantity: number;
}

const key = "cosmetics.cart.v1";
const Cart = createContext<{
  ready: boolean;
  items: CartItem[];
  add: (item: CartItem) => string | null;
  change: (id: string, quantity: number) => void;
  purchased: (lines: CartItem[]) => void;
} | null>(null);

function readCart(): CartItem[] {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(data)) return [];
    const ids = new Set<string>();
    return data
      .filter((i) => {
        if (
          !i ||
          ![i.name, i.label, i.thumb, i.slug, i.id].every((v) => typeof v === "string") ||
          !/^[a-f0-9-]{36}$/.test(i.id) ||
          ids.has(i.id) ||
          !Number.isSafeInteger(i.price) ||
          i.price <= 0 ||
          !Number.isInteger(i.quantity) ||
          i.quantity < 1 ||
          i.quantity > 10
        )
          return false;
        ids.add(i.id);
        return true;
      })
      .slice(0, 20);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setItems(readCart());
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (event.key === key || event.key === null) setItems(readCart());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function save(next: CartItem[]) {
    setItems(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* keep an in-memory cart */
    }
  }
  function add(item: CartItem) {
    const old = items.find((i) => i.id === item.id);
    if (!old && items.length >= 20) return "Savatga 20 tagacha turdagi mahsulot qo‘shish mumkin.";
    const quantity = (old?.quantity ?? 0) + item.quantity;
    if (quantity > 10) return "Har bir variantdan 10 tagacha qo‘shish mumkin.";
    save(old ? items.map((i) => (i === old ? { ...item, quantity } : i)) : [...items, item]);
    return null;
  }
  function change(id: string, quantity: number) {
    save(items.map((i) => (i.id === id ? { ...i, quantity: Math.min(10, quantity) } : i)).filter((i) => i.quantity > 0));
  }
  function purchased(lines: CartItem[]) {
    save(items.map((i) => ({ ...i, quantity: i.quantity - (lines.find((l) => l.id === i.id)?.quantity ?? 0) })).filter((i) => i.quantity > 0));
  }
  return <Cart.Provider value={{ ready, items, add, change, purchased }}>{children}</Cart.Provider>;
}

export function useCart() {
  const value = useContext(Cart);
  if (!value) throw new Error("CartProvider missing");
  return value;
}
