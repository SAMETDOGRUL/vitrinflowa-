import type { Metadata } from "next";
import { Toaster } from "sonner";
import { CookieBanner } from "@/components/CookieBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: "VitrinFlow AI — Telegram'dan Dolap & Gardrops'a Otomatik İlan SaaS",
  description:
    "Telegram gruplarından seçtiğiniz ürünleri yapay zeka ile başlık, açıklama ve komisyon farkındalıklı fiyatla saniyeler içinde Dolap ve Gardrops mağazalarınıza yükleyin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-[#FFFDFB] text-zinc-900 selection:bg-orange-100 selection:text-orange-900">
        {children}
        <CookieBanner />
        <Toaster theme="light" richColors position="bottom-right" />
      </body>
    </html>
  );
}
