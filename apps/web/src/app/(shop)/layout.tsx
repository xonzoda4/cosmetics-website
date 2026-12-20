import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

import { CartProvider } from "@/lib/cart";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <Header />
      <main className="shop mx-auto min-h-[60vh] max-w-[1248px] px-4 sm:px-6">{children}</main>
      <Footer />
    </CartProvider>
  );
}
