import type { Metadata, Viewport } from "next";
import { adminLang } from "@/lib/admin/page";
import { fontVariables } from "@/lib/fonts";
import { adminText } from "@/messages/admin";
import "../globals.css";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#1f3a2e" };
export const metadata: Metadata = { title: "Clinic admin", robots: { index: false, follow: false }, formatDetection: { telephone: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const lang = await adminLang();
  return (
    <html lang={`${lang}-IN`} className={fontVariables}>
      <body className="admin">
        <a href="#main" className="sr-only z-50 rounded-control bg-tulsi px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{adminText(lang).skip}</a>
        {children}
      </body>
    </html>
  );
}
