import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

const LEGAL_LINKS = [
  { href: "/legal/kvkk", label: "KVKK Aydınlatma Metni" },
  { href: "/legal/kullanim-kosullari", label: "Kullanım Koşulları" },
  { href: "/legal/mesafeli-satis", label: "Mesafeli Satış Sözleşmesi" },
  { href: "/legal/iptal-iade", label: "İptal & İade Politikası" },
];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FFFDFB] text-zinc-900">
      <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FE6019] to-rose-500 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-base font-extrabold text-zinc-900">
              VitrinFlow<span className="text-[#FE6019]">.ai</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-700 hover:text-[#FE6019] transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Ana Sayfaya Dön
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 py-12 grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="sticky top-24 space-y-1 rounded-2xl border border-orange-100 bg-white p-3 shadow-xs">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Yasal Belgeler
            </div>
            {LEGAL_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="block rounded-xl px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-orange-50 hover:text-[#FE6019] transition"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </aside>

        <main className="lg:col-span-9 rounded-3xl border border-orange-100 bg-white p-8 sm:p-10 shadow-sm prose prose-sm max-w-none">
          {children}
        </main>
      </div>
    </div>
  );
}
