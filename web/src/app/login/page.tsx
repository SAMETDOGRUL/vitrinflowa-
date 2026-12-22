"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGoogleLogin() {
    setErrorMsg(null);
    if (!supabase) {
      setErrorMsg("Google ile giriş için Supabase bağlantısı gereklidir.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/dashboard`,
      },
    });
    if (error) {
      setErrorMsg(`Google girişi başlatılamadı: ${error.message}`);
      toast.error("Google girişi başlatılamadı.");
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();

    try {
      // 1. Kalıcı Bulut Kimlik Doğrulama (Supabase Auth — Render yeniden başlasa bile hesaplar silinmez!)
      if (supabase) {
        if (mode === "register") {
          const { data, error } = await supabase.auth.signUp({
            email: normalizedEmail,
            password,
            options: {
              data: {
                workspace_name: workspaceName.trim() || "Mağazam",
                full_name: workspaceName.trim() || "Mağaza Yöneticisi",
              },
            },
          });

          if (error) {
            const msg = error.message.toLowerCase().includes("already registered")
              ? "Bu e-posta adresi zaten kayıtlı. Lütfen Giriş Yap sekmesini kullanın."
              : error.message;
            setErrorMsg(msg);
            toast.error(msg);
            setLoading(false);
            return;
          }

          if (data.session) {
            if (typeof window !== "undefined") {
              localStorage.setItem("vitrinflow_token", data.session.access_token);
              localStorage.setItem("vitrinflow_user_email", normalizedEmail);
            }
            toast.success("Hesabınız kalıcı olarak oluşturuldu!");
            router.push("/dashboard");
            return;
          }

          // Supabase e-posta onayı açıksa kullanıcıyı net bilgilendir
          const okMsg =
            "Hesabınız oluşturuldu! E-posta kutunuza (Spam klasörü dahil) gelen onay bağlantısına tıkladıktan sonra giriş yapabilirsiniz.";
          setInfoMsg(okMsg);
          toast.success("Kayıt tamamlandı! Lütfen e-postanızı onaylayın.");
          setMode("login");
          setLoading(false);
          return;
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });

          if (error) {
            let msg = "E-posta veya şifre hatalı. Henüz hesabınız yoksa önce '14 Gün Ücretsiz Kayıt' sekmesinden hesap oluşturun.";
            if (error.message.toLowerCase().includes("email not confirmed")) {
              msg = "E-posta adresiniz henüz onaylanmamış. Lütfen gelen kutunuzdaki onay linkine tıklayın.";
            }
            setErrorMsg(msg);
            toast.error(msg);
            setLoading(false);
            return;
          }

          if (typeof window !== "undefined" && data.session) {
            localStorage.setItem("vitrinflow_token", data.session.access_token);
            localStorage.setItem("vitrinflow_user_email", normalizedEmail);
          }
          toast.success("Giriş başarılı!");
          router.push("/dashboard");
          return;
        }
      }

      // 2. Yerel geliştirme yedek akışı (Supabase env yoksa FastAPI)
      const endpoint = mode === "login" ? "/api/v1/auth/login" : "/api/v1/auth/register";
      const body =
        mode === "login"
          ? { email: normalizedEmail, password }
          : {
              email: normalizedEmail,
              password,
              workspace_name: workspaceName.trim(),
              full_name: workspaceName.trim() || "Mağaza Yöneticisi",
            };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.detail || "Giriş veya kayıt işlemi başarısız oldu.";
        setErrorMsg(msg);
        toast.error(msg);
        setLoading(false);
        return;
      }

      if (typeof window !== "undefined") {
        localStorage.setItem("vitrinflow_token", data.access_token);
        localStorage.setItem("vitrinflow_user_email", normalizedEmail);
      }
      toast.success(mode === "login" ? "Giriş başarılı!" : "Hesabınız oluşturuldu!");
      router.push("/dashboard");
    } catch {
      const msg = "Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FFFDFB] px-4">
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-orange-200/45 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-rose-200/40 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-orange-100 bg-white/95 p-8 shadow-2xl shadow-orange-200/40 backdrop-blur">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FE6019] to-rose-500 text-white shadow-md shadow-orange-500/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold text-zinc-900">
            VitrinFlow<span className="text-[#FE6019]">.ai</span>
          </span>
        </Link>

        <div className="mt-6 grid grid-cols-2 rounded-full bg-orange-50/80 p-1 border border-orange-100">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
            }}
            className={`rounded-full py-2 text-xs font-bold transition ${
              mode === "login"
                ? "bg-[#FE6019] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setErrorMsg(null);
            }}
            className={`rounded-full py-2 text-xs font-bold transition ${
              mode === "register"
                ? "bg-[#FE6019] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            14 Gün Ücretsiz Kayıt
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Mağaza / Çalışma Alanı Adı
              </label>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                placeholder="Örn: Moda Vitrini Butik"
                required
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#FE6019] focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">E-posta</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@mail.com"
              required
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#FE6019] focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Şifre</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="En az 6 karakter"
              minLength={6}
              required
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-[#FE6019] focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FE6019] to-[#FF8A4C] py-3 text-sm font-bold text-white hover:opacity-95 disabled:opacity-50 transition shadow-lg shadow-orange-500/25"
          >
            {loading
              ? "Kontrol ediliyor..."
              : mode === "login"
              ? "Panele Giriş Yap"
              : "Hesap Oluştur & Başla"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-200" />
          <span className="text-[11px] font-semibold text-zinc-400">veya</span>
          <div className="h-px flex-1 bg-zinc-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-full border border-zinc-200 bg-white py-2.5 text-sm font-bold text-zinc-800 shadow-xs transition hover:bg-zinc-50 disabled:opacity-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          Google ile Devam Et
        </button>

        <p className="mt-5 text-center text-[11px] text-zinc-500">
          Devam ederek{" "}
          <Link href="/legal/kvkk" className="font-semibold text-[#FE6019] hover:underline">
            KVKK Aydınlatma Metni
          </Link>{" "}
          ve{" "}
          <Link href="/legal/kullanim-kosullari" className="font-semibold text-[#FE6019] hover:underline">
            Kullanım Koşulları
          </Link>
          &apos;nı kabul etmiş olursunuz.
        </p>
      </div>
    </div>
  );
}
