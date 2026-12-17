"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage("Silakan masukkan email dan kata sandi.");
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error || !data.user) {
        setErrorMessage("Email atau kata sandi tidak valid. Silakan coba lagi.");
        setIsLoading(false);
        return;
      }

      // Verifikasi hak akses admin
      const { data: adminRow, error: adminError } = await supabase
        .from("admins")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError || !adminRow) {
        await supabase.auth.signOut();
        setErrorMessage("Akun ini tidak memiliki hak akses pemilik.");
        setIsLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Terjadi gangguan koneksi. Silakan periksa jaringan kamu.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-bg p-3.5 text-sm font-medium text-danger"
        >
          <AlertCircle className="size-5 shrink-0" aria-hidden />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-email" className="text-sm font-semibold text-ink-900">
          Email pemilik
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-600" aria-hidden />
          <input
            id="admin-email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="pemilik@rumahmakansipil.com"
            disabled={isLoading}
            className="h-12 w-full rounded-xl border border-line bg-card pr-3.5 pl-10 text-base text-ink-900 outline-none transition placeholder:text-ink-600/70 focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:opacity-50"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="admin-password" className="text-sm font-semibold text-ink-900">
          Kata sandi
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-600" aria-hidden />
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            disabled={isLoading}
            className="h-12 w-full rounded-xl border border-line bg-card pr-12 pl-10 text-base text-ink-900 outline-none transition placeholder:text-ink-600/70 focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:opacity-50"
          />
          {/* Label sengaja "sandi" (bukan "kata sandi") supaya tidak bentrok dengan label input. */}
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label="Tampilkan sandi"
            aria-pressed={showPassword}
            aria-controls="admin-password"
            className="absolute top-1/2 right-0.5 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-xl text-ink-600 transition hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
          >
            {showPassword ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isLoading}
        className="mt-1 h-12 w-full rounded-xl text-base font-bold"
      >
        <LogIn className="size-4" aria-hidden />
        {isLoading ? "Memeriksa kredensial..." : "Masuk ke Dashboard"}
      </Button>
    </form>
  );
}
