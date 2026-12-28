"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { getPublicApiBase } from "@/lib/api";

const INITIAL_FORM = {
  nama: "",
  email: "",
  subjek: "",
  pesan: "",
};

export default function KontakForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setSuccessMessage(null);

    try {
      const res = await fetch(`${getPublicApiBase()}/api/pesan/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 201) {
        setForm(INITIAL_FORM);
        setSuccessMessage(
          "Terima kasih! Pesan Anda telah berhasil dikirim dan akan segera ditinjau oleh pengurus PRM Sribit.",
        );
        return;
      }

      if (res.status === 400 && data && typeof data === "object") {
        setErrors(data);
        return;
      }

      if (res.status === 429) {
        setErrors({
          detail:
            "Terlalu banyak pesan dalam satu waktu. Silakan coba kembali beberapa saat lagi (batas maksimal 5 pesan per jam).",
        });
        return;
      }

      setErrors({
        detail:
          (data && typeof data.detail === "string" && data.detail) ||
          `Gagal mengirim pesan (HTTP ${res.status}). Silakan coba lagi.`,
      });
    } catch {
      setErrors({
        detail:
          "Tidak dapat terhubung ke server API. Periksa koneksi Anda dan pastikan backend berjalan.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderFieldError = (field) => {
    const err = errors[field];
    if (!err || !Array.isArray(err) || err.length === 0) return null;
    return (
      <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
        {err.join(" ")}
      </p>
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
          <p>{successMessage}</p>
        </div>
      )}

      {(errors.detail || errors.non_field_errors) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errors.detail || errors.non_field_errors?.join(" ")}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="nama" className="block text-sm font-semibold text-ink">
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <input
            id="nama"
            name="nama"
            type="text"
            value={form.nama}
            onChange={handleChange}
            placeholder="Contoh: Ahmad Fauzi"
            aria-invalid={Boolean(errors.nama)}
            className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 sm:text-sm ${
              errors.nama
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-border focus:border-primary focus:ring-primary/15"
            }`}
          />
          {renderFieldError("nama")}
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-ink">
            Alamat Email <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="nama@contoh.com"
            aria-invalid={Boolean(errors.email)}
            className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 sm:text-sm ${
              errors.email
                ? "border-red-400 focus:border-red-500 focus:ring-red-100"
                : "border-border focus:border-primary focus:ring-primary/15"
            }`}
          />
          {renderFieldError("email")}
        </div>
      </div>

      <div>
        <label htmlFor="subjek" className="block text-sm font-semibold text-ink">
          Subjek <span className="text-red-500">*</span>
        </label>
        <input
          id="subjek"
          name="subjek"
          type="text"
          value={form.subjek}
          onChange={handleChange}
          placeholder="Contoh: Informasi Jadwal Pengajian Rutin"
          aria-invalid={Boolean(errors.subjek)}
          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 sm:text-sm ${
            errors.subjek
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-border focus:border-primary focus:ring-primary/15"
          }`}
        />
        {renderFieldError("subjek")}
      </div>

      <div>
        <label htmlFor="pesan" className="block text-sm font-semibold text-ink">
          Pesan <span className="text-red-500">*</span>
        </label>
        <textarea
          id="pesan"
          name="pesan"
          rows={5}
          value={form.pesan}
          onChange={handleChange}
          placeholder="Tuliskan pesan, pertanyaan, atau saran Anda (minimal 20 karakter)..."
          aria-invalid={Boolean(errors.pesan)}
          className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-base text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 sm:text-sm ${
            errors.pesan
              ? "border-red-400 focus:border-red-500 focus:ring-red-100"
              : "border-border focus:border-primary focus:ring-primary/15"
          }`}
        />
        {renderFieldError("pesan")}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-light disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Mengirim Pesan...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Kirim Pesan</span>
          </>
        )}
      </button>
    </form>
  );
}
