import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/inter";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { ToastProvider } from "@/components/ui";
import { SHOP_NAME } from "@/lib/format";

export const metadata: Metadata = {
  title: { default: `${SHOP_NAME}: kosmetika do'koni`, template: `%s | ${SHOP_NAME}` },
  description: "Teri, soch va makiyaj uchun sifatli kosmetika. Telegram orqali tez va oson buyurtma bering.",
};

export const viewport: Viewport = { themeColor: "#fffcf9", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz">
      <body className="min-h-dvh">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
