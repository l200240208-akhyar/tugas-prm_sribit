"use client";

import { AlertCircle, Loader2, Lock, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getPublicApiBase } from "@/lib/api";
import { getAccessToken, saveTokens } from "@/lib/auth";

export default function MasukClient() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (getAccessToken()) {
      router.replace("/kelola");
    }
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Username dan password wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${getPublicApiBase()}/api/auth/token/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 401) {
          setError("Username atau password salah. Pastikan akun Anda berstatus staf.");
        } else {
          setError(data?.detail || `Login gagal (HTTP ${res.status}). Silakan coba kembali.`);
        }
        return;
      }

      if (!data.access || !data.refresh) {
        setError("Respons token dari server tidak lengkap.");
        return;
      }

      // Pastikan akun yang login memiliki hak akses staf
      const meRes = await fetch(`${getPublicApiBase()}/api/kelola/me/`, {
        headers: { Authorization: `Bearer ${data.access}` },
      });

      if (!meRes.ok) {
        setError(
          meRes.status === 403
            ? "Akun Anda bukan akun staf sehingga tidak dapat membuka dashboard pengurus."
            : "Gagal memverifikasi hak akses akun.",
        );
        return;
      }

      saveTokens({ access: data.access, refresh: data.refresh });
      router.replace("/kelola");
    } catch (err) {
      const apiUrl = `${getPublicApiBase()}/api/auth/token/`;
      const detail = err instanceof Error ? err.message : "";
      setError(
        `Tidak dapat terhubung ke server API (${apiUrl}). Pastikan backend Django sedang berjalan dan CORS mengizinkan origin ini.${detail ? ` [${detail}]` : ""}`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-serif text-2xl font-bold text-ink">
            Masuk Dashboard Pengurus
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Gunakan akun staf PRM Sribit untuk mengelola berita dan pesan masuk.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-semibold text-ink">
              Username
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username staf"
              className="mt-1.5 w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-ink">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="mt-1.5 w-full rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Masuk</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-muted">
          Token JWT disimpan pada <code className="rounded bg-canvas px-1.5 py-0.5">sessionStorage</code>{" "}
          dan dikirim melalui header <code className="rounded bg-canvas px-1.5 py-0.5">Authorization: Bearer</code>.
        </p>
      </div>

      <Link
        href="/"
        className="mt-6 text-center text-sm font-medium text-primary hover:underline"
      >
        &larr; Kembali ke halaman publik
      </Link>
    </div>
  );
}
