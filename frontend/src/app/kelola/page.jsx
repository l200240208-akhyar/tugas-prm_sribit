import KelolaClient from "./KelolaClient";

export const metadata = {
  title: "Dashboard Pengurus",
  description: "Panel pengelolaan berita (termasuk draf) dan pesan masuk PRM Sribit.",
};

export default function KelolaPage() {
  return <KelolaClient />;
}
