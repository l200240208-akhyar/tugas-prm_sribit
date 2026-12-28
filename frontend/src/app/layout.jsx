import { Merriweather, Plus_Jakarta_Sans } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getProfil, getTautanTerkait } from "@/lib/api";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-merriweather",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    default: "PRM Sribit — Pimpinan Ranting Muhammadiyah Sribit",
    template: "%s | PRM Sribit",
  },
  description:
    "Website informasi Pimpinan Ranting Muhammadiyah (PRM) Sribit, Kecamatan Delanggu, Kabupaten Klaten (tugas kuliah TIF1336).",
};

export default async function RootLayout({ children }) {
  const [profilRes, tautanRes] = await Promise.all([
    getProfil(),
    getTautanTerkait(),
  ]);

  const profil = profilRes.data;
  const tautan = tautanRes.data || [];

  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${merriweather.variable}`}>
      <body className="flex min-h-screen flex-col antialiased">
        <Header
          namaSingkat={profil?.nama_singkat || "PRM Sribit"}
          organisasiInduk={profil?.organisasi_induk || "PCM Delanggu • Klaten"}
        />
        <main className="flex-1">{children}</main>
        <Footer profil={profil} tautan={tautan} />
      </body>
    </html>
  );
}
