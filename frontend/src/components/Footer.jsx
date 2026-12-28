import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { EMAIL_SEKRETARIAT } from "@/lib/organization";

export default function Footer({ profil, tautan }) {
  const nama = profil?.nama || "Pimpinan Ranting Muhammadiyah Sribit";
  const namaSingkat = profil?.nama_singkat || "PRM Sribit";
  const alamat =
    profil?.alamat ||
    "Sendang, Desa Sribit, Kecamatan Delanggu, Kabupaten Klaten, Jawa Tengah 57471";
  const email = profil?.email || EMAIL_SEKRETARIAT;

  return (
    <footer className="mt-auto border-t-4 border-accent bg-primary-dark text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identitas */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/95 p-1.5 shadow-sm">
                <img
                  src="/images/logo-muhammadiyah.svg"
                  alt="Logo Muhammadiyah"
                  className="h-10 w-10 object-contain"
                />
              </div>
              <div>
                <p className="font-serif text-lg font-bold tracking-tight text-white">
                  {nama}
                </p>
                <p className="text-xs font-medium text-accent-light">
                  {profil?.organisasi_induk || "PCM Delanggu (PDM Klaten)"}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-sm text-emerald-100/90">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
                <span>{alamat}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
                <span>{profil?.telepon || "Telepon resmi belum tersedia"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
                <a href={`mailto:${email}`} className="transition-colors hover:text-white">
                  {email}
                </a>
              </div>
            </div>
          </div>

          {/* Navigasi Cepat */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-accent-light">
              Navigasi
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-emerald-100/90">
              <li>
                <Link href="/profil" className="transition-colors hover:text-white">
                  Profil &amp; Pengurus
                </Link>
              </li>
              <li>
                <Link href="/layanan" className="transition-colors hover:text-white">
                  Layanan &amp; Program
                </Link>
              </li>
              <li>
                <Link href="/berita" className="transition-colors hover:text-white">
                  Berita Terkini
                </Link>
              </li>
              <li>
                <Link href="/agenda" className="transition-colors hover:text-white">
                  Agenda Kegiatan
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="transition-colors hover:text-white">
                  Hubungi Kami
                </Link>
              </li>
            </ul>
          </div>

          {/* Tautan Terkait dari API */}
          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-accent-light">
              Tautan Terkait
            </h2>
            {tautan.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm text-emerald-100/90">
                {tautan.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
                    >
                      <span>{item.nama}</span>
                      <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-emerald-100/70">
                Tautan terkait belum tersedia saat ini.
              </p>
            )}
          </div>
        </div>

        {/* Keterangan tugas kuliah & atribusi wajib */}
        <div className="mt-10 border-t border-white/15 pt-6 text-xs leading-relaxed text-emerald-100/80">
          <p className="font-medium text-white">
            Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336),
            bukan website resmi {namaSingkat}.
          </p>
          <p className="mt-1.5">
            Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via{" "}
            <a
              href="https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-white/40 underline-offset-2 hover:text-white"
            >
              Wikimedia Commons
            </a>
            , lisensi CC BY-SA 4.0. Ilustrasi banner dan avatar monogram dibuat sebagai grafis
            editorial tugas kuliah tanpa menampilkan foto pribadi tanpa izin.
          </p>
          <p className="mt-2 text-emerald-200/60">
            &copy; {new Date().getFullYear()} Tugas Kuliah TIF1336 — Studi Kasus {nama}.
          </p>
        </div>
      </div>
    </footer>
  );
}
