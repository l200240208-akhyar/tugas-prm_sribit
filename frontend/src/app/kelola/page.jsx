import KelolaClient from "./KelolaClient";

export const metadata = {
  title: "Dashboard Pengurus",
  description: "Panel pengelolaan konten website, pesan masuk, pengguna, dan grup PRM Sribit.",
};

export default function KelolaPage() {
  return <KelolaClient />;
}
