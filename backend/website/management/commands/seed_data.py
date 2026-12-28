"""Management command untuk mengisi data riil PRM Sribit ke database kosong."""

from datetime import datetime
from io import BytesIO
import math

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone
from PIL import Image, ImageDraw, ImageFont

from website.models import (
    Agenda,
    Berita,
    JenisOrganisasi,
    Layanan,
    Pengurus,
    Profil,
    TautanTerkait,
)


def _load_font(size: int, bold: bool = False):
    candidates = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
    ]
    for path in candidates:
        try:
            return ImageFont.truetype(path, size=size)
        except OSError:
            continue
    return ImageFont.load_default()


def _make_editorial_banner(
    width: int,
    height: int,
    bg_start: tuple[int, int, int],
    bg_end: tuple[int, int, int],
    accent: tuple[int, int, int],
    kicker: str,
    title: str,
    subtitle: str = "",
) -> ContentFile:
    """Membuat ilustrasi editorial geometris (tanpa wajah/foto tak berizin)."""
    img = Image.new("RGB", (width, height), bg_start)
    draw = ImageDraw.Draw(img)

    # Gradasi vertikal halus
    for y in range(height):
        t = y / max(height - 1, 1)
        r = int(bg_start[0] + (bg_end[0] - bg_start[0]) * t)
        g = int(bg_start[1] + (bg_end[1] - bg_start[1]) * t)
        b = int(bg_start[2] + (bg_end[2] - bg_start[2]) * t)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Motif sinar mentari minimalis di sisi kanan
    cx, cy = int(width * 0.84), int(height * 0.42)
    for angle_deg in range(0, 360, 30):
        rad = math.radians(angle_deg)
        x1 = cx + int(math.cos(rad) * (height * 0.14))
        y1 = cy + int(math.sin(rad) * (height * 0.14))
        x2 = cx + int(math.cos(rad) * (height * 0.46))
        y2 = cy + int(math.sin(rad) * (height * 0.46))
        draw.line([(x1, y1), (x2, y2)], fill=accent, width=3)

    radius_outer = int(height * 0.16)
    radius_inner = int(height * 0.105)
    draw.ellipse(
        [cx - radius_outer, cy - radius_outer, cx + radius_outer, cy + radius_outer],
        outline=accent,
        width=4,
    )
    draw.ellipse(
        [cx - radius_inner, cy - radius_inner, cx + radius_inner, cy + radius_inner],
        fill=accent,
    )

    # Pola lengkung arsitektur tipis di bagian bawah
    arch_w = width // 6
    for i in range(-1, 8):
        x0 = i * arch_w
        draw.arc(
            [x0, height - arch_w // 2, x0 + arch_w, height + arch_w // 2],
            180,
            360,
            fill=(255, 255, 255),
            width=1,
        )

    # Teks editorial
    font_kicker = _load_font(max(18, height // 24), bold=True)
    font_title = _load_font(max(30, height // 11), bold=True)
    font_sub = _load_font(max(18, height // 24), bold=False)

    pad_x = int(width * 0.065)
    kicker_y = int(height * 0.24)
    draw.rectangle([pad_x, kicker_y, pad_x + 48, kicker_y + 4], fill=accent)
    draw.text((pad_x, kicker_y + 16), kicker.upper(), fill=accent, font=font_kicker)

    # Pembungkus baris sederhana
    words = title.split()
    lines = []
    cur = []
    max_chars = 26 if width >= 1000 else 22
    for word in words:
        test = " ".join(cur + [word])
        if len(test) > max_chars and cur:
            lines.append(" ".join(cur))
            cur = [word]
        else:
            cur.append(word)
    if cur:
        lines.append(" ".join(cur))

    y_text = kicker_y + 52
    for line in lines[:3]:
        draw.text((pad_x, y_text), line, fill=(248, 251, 249), font=font_title)
        y_text += int(height // 9.2)

    if subtitle:
        draw.text((pad_x, y_text + 14), subtitle, fill=(214, 232, 224), font=font_sub)

    buf = BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return ContentFile(buf.getvalue())


def _make_monogram_avatar(name: str, bg: tuple[int, int, int], accent: tuple[int, int, int]) -> ContentFile:
    """Membuat avatar monogram elegan untuk pengurus tanpa foto resmi berizin."""
    size = 480
    img = Image.new("RGB", (size, size), bg)
    draw = ImageDraw.Draw(img)

    # Lingkaran luar tipis
    margin = 36
    draw.ellipse([margin, margin, size - margin, size - margin], outline=accent, width=4)
    draw.ellipse([72, 72, size - 72, size - 72], fill=(bg[0] + 10, min(bg[1] + 16, 255), min(bg[2] + 12, 255)))

    # Ambil inisial tanpa gelar umum
    clean_tokens = [
        t.strip(".,")
        for t in name.split()
        if t.strip(".,").lower() not in {"h", "dr", "drs", "prof", "ir", "immawan"}
    ]
    initials = "".join(t[0].upper() for t in clean_tokens[:2]) or "PM"

    font = _load_font(148, bold=True)
    bbox = draw.textbbox((0, 0), initials, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((size - tw) // 2, (size - th) // 2 - 14), initials, fill=(247, 250, 248), font=font)

    # Garis aksen kecil di bawah inisial
    draw.rectangle([size // 2 - 44, size - 138, size // 2 + 44, size - 132], fill=accent)

    buf = BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return ContentFile(buf.getvalue())


def _aware_dt(year: int, month: int, day: int, hour: int = 8, minute: int = 0):
    return timezone.make_aware(datetime(year, month, day, hour, minute), timezone.get_current_timezone())


class Command(BaseCommand):
    help = "Mengisi data riil Pimpinan Ranting Muhammadiyah (PRM) Sribit ke database."

    def handle(self, *args, **options):
        self.stdout.write("Mengisi data PRM Sribit...")

        # 1. PROFIL ORGANISASI (singleton)
        profil = Profil.objects.first()
        if profil is None:
            profil = Profil(
                nama="Pimpinan Ranting Muhammadiyah Sribit",
                nama_singkat="PRM Sribit",
                jenis=JenisOrganisasi.PRM,
                organisasi_induk="PCM Delanggu (PDM Klaten)",
                tagline="Menebar dakwah Islam berkemajuan, melayani umat dan masyarakat Desa Sribit dengan amanah.",
                tentang=(
                    "Pimpinan Ranting Muhammadiyah (PRM) Sribit merupakan struktur persyarikatan "
                    "Muhammadiyah di tingkat Desa Sribit, Kecamatan Delanggu, Kabupaten Klaten, "
                    "Jawa Tengah, di bawah koordinasi Pimpinan Cabang Muhammadiyah (PCM) Delanggu. "
                    "PRM Sribit menjadi penggerak dakwah keagamaan, layanan sosial kemasyarakatan, "
                    "pengembangan pendidikan keislaman, serta pemberdayaan ekonomi warga. "
                    "Pada ajang Cabang Ranting dan Masjid (CRM) Award 2026, PRM Sribit berhasil meraih "
                    "predikat Juara I Ranting Unggulan."
                ),
                sejarah=(
                    "PRM Sribit tumbuh dari semangat dakwah warga Muhammadiyah di Desa Sribit, "
                    "Kecamatan Delanggu, Kabupaten Klaten. Dalam perjalanannya, PRM Sribit membangun "
                    "fasilitas kelembagaan seperti Gedung Diniyah PRM Sribit, mengembangkan program "
                    "pendidikan Al-Qur'an bertajuk Sribit Menghafal, meluncurkan Mobil Layanan Umat "
                    "bersama Lazismu, serta menjalin kolaborasi lintas lembaga seperti RSU PKU "
                    "Muhammadiyah Delanggu dan Damkar Kabupaten Klaten. Rangkaian inovasi pelayanan "
                    "tersebut mengantarkan PRM Sribit meraih Juara I Ranting Unggulan pada CRM Award 2026."
                ),
                visi=(
                    "Terwujudnya masyarakat Desa Sribit yang Islami, berkemajuan, peduli sesama, "
                    "dan berdaya di bidang keagamaan, pendidikan, sosial, serta ekonomi."
                ),
                misi=(
                    "Menguatkan dakwah Islam berkemajuan melalui pengajian rutin dan pembinaan jamaah.\n"
                    "Mengembangkan pendidikan keislaman dan literasi Al-Qur'an melalui TPQ, Gedung Diniyah, dan program Sribit Menghafal.\n"
                    "Menghadirkan layanan sosial dan kesehatan masyarakat secara kolaboratif bersama Lazismu dan RSU PKU Muhammadiyah Delanggu.\n"
                    "Mendorong kemandirian ekonomi warga melalui program kewirausahaan dan pengelolaan dana umat yang amanah.\n"
                    "Menumbuhkan kesiapsiagaan bencana, kebersamaan warga, serta sinergi aktif dengan PCM Delanggu dan pemerintah setempat."
                ),
                alamat="Sendang, Desa Sribit, Kecamatan Delanggu, Kabupaten Klaten, Jawa Tengah 57471",
                telepon="",
                email="sekretariat@prmsribit.or.id",
                jam_layanan="Menyesuaikan jadwal kegiatan ranting dan layanan umat",
                angka_1_label="Penghargaan CRM Award 2026",
                angka_1_nilai="Juara I",
                angka_2_label="Bidang Kerja Aktif",
                angka_2_nilai="6",
                angka_3_label="Program & Layanan Utama",
                angka_3_nilai="6",
            )
            banner = _make_editorial_banner(
                1440,
                760,
                (11, 66, 51),
                (18, 98, 76),
                (218, 170, 48),
                "PCM Delanggu • Kabupaten Klaten",
                "Pimpinan Ranting Muhammadiyah Sribit",
                "Ranting Unggulan Juara I CRM Award 2026",
            )
            profil.gambar_utama.save("hero-prm-sribit.png", banner, save=False)
            profil.save()
            self.stdout.write(self.style.SUCCESS("  ✓ Profil PRM Sribit dibuat."))
        else:
            fields_to_update = []
            if not profil.email:
                profil.email = "sekretariat@prmsribit.or.id"
                fields_to_update.append("email")
            if profil.angka_2_label == "Bidang Kerja Aktif" and profil.angka_2_nilai == "5":
                profil.angka_2_nilai = "6"
                fields_to_update.append("angka_2_nilai")
            if fields_to_update:
                profil.save(update_fields=[*fields_to_update, "diperbarui_pada"])
                self.stdout.write(self.style.SUCCESS("  ✓ Profil diperbarui dari materi organisasi."))
            else:
                self.stdout.write("  • Profil sudah ada, tidak ada perubahan.")

        # 2. PENGURUS (nama & jabatan riil dari prmsribit.or.id dan pcmdelanggu.or.id)
        pengurus_data = [
            ("Joko Suseo, A.Md.", "Ketua PRM Sribit", "Pimpinan Harian", "2022–2027", 1),
            ("Taufan Andriyanto, S.T.", "Ketua Bidang", "Bidang Pendidikan", "2022–2027", 2),
            ("Dr. Eric Kunto Aribowo, M.A.", "Wakil Ketua Bidang", "Bidang Pendidikan", "2022–2027", 3),
            ("Muhammad Arya Yudhistira", "Sekretaris Bidang", "Bidang Pendidikan", "2022–2027", 4),
            ("Yulliyanto, S.Pd.", "Bendahara Bidang", "Bidang Pendidikan", "2022–2027", 5),
            ("Piyanto, A.Md.", "Ketua Bidang", "Bidang Sosial", "2022–2027", 6),
            ("Sugiyanto", "Wakil Ketua Bidang", "Bidang Sosial", "2022–2027", 7),
            ("Fajar Wiyono", "Sekretaris Bidang", "Bidang Sosial", "2022–2027", 8),
            ("Muhammad Tri Ardi Ananta, S.Si.", "Bendahara Bidang", "Bidang Sosial", "2022–2027", 9),
            ("H. Teguh Budianto", "Ketua Bidang", "Bidang Ekonomi & Kewirausahaan", "2022–2027", 10),
            ("Risang Pramudya Wardana, S.Pt.", "Wakil Ketua Bidang", "Bidang Ekonomi & Kewirausahaan", "2022–2027", 11),
            ("Andri Yulianto, S.E.", "Sekretaris Bidang", "Bidang Ekonomi & Kewirausahaan", "2022–2027", 12),
            ("Wahyu Biworo", "Bendahara Bidang", "Bidang Ekonomi & Kewirausahaan", "2022–2027", 13),
            ("Artony Kurniawan, S.E.", "Ketua Bidang", "Bidang Tabligh", "2022–2027", 14),
        ]
        avatar_palettes = [
            ((11, 74, 57), (218, 170, 48)),
            ((20, 88, 72), (229, 189, 86)),
            ((15, 62, 74), (218, 170, 48)),
            ((38, 78, 52), (228, 185, 76)),
        ]
        created_pengurus = 0
        for idx, (nama, jabatan, bidang, periode, urutan) in enumerate(pengurus_data):
            obj, created = Pengurus.objects.get_or_create(
                nama=nama,
                defaults={
                    "jabatan": jabatan,
                    "bidang": bidang,
                    "periode": periode,
                    "urutan": urutan,
                },
            )
            if created:
                bg, accent = avatar_palettes[idx % len(avatar_palettes)]
                obj.foto.save(f"pengurus-{urutan}.png", _make_monogram_avatar(nama, bg, accent), save=True)
                created_pengurus += 1
        self.stdout.write(self.style.SUCCESS(f"  ✓ {created_pengurus} pengurus baru ditambahkan."))

        # 3. LAYANAN / PROGRAM
        layanan_data = [
            (
                "Mobil Layanan Umat",
                "Layanan transportasi sosial dan kemanusiaan hasil sinergi PRM Sribit bersama Lazismu.",
                (
                    "Mobil Layanan Umat merupakan fasilitas operasional sosial kemasyarakatan yang "
                    "diluncurkan oleh PRM Sribit bersama Lazismu. Layanan ini ditujukan untuk "
                    "membantu mobilitas warga pada kebutuhan sosial, kesehatan, dan keperluan "
                    "darurat umat di wilayah Desa Sribit dan sekitarnya.\n\n"
                    "Sumber informasi: publikasi resmi PRM Sribit (prmsribit.or.id) dan PCM Delanggu "
                    "(pcmdelanggu.or.id)."
                ),
                1,
                ((11, 74, 57), (20, 108, 84), (224, 176, 52)),
                "Layanan Sosial",
            ),
            (
                "Sribit Menghafal & Rumah Qur'an",
                "Program pembinaan tahfiz dan literasi Al-Qur'an bagi anak-anak serta jamaah Desa Sribit.",
                (
                    "Program Sribit Menghafal merupakan salah satu inovasi unggulan PRM Sribit di "
                    "bidang pendidikan keagamaan. Program ini mendorong kecintaan terhadap Al-Qur'an "
                    "sejak dini melalui pembinaan rutin di Rumah Qur'an dan mendapat apresiasi dari "
                    "PWM Jawa Tengah serta Kemenag setempat.\n\n"
                    "Sumber informasi: publikasi resmi PCM Delanggu (pcmdelanggu.or.id) dan kanal "
                    "dokumentasi Muhammadiyah Sribit."
                ),
                2,
                ((17, 68, 76), (26, 98, 106), (224, 176, 52)),
                "Bidang Pendidikan",
            ),
            (
                "Pemeriksaan Kesehatan Gratis",
                "Bakti sosial layanan kesehatan hasil kerja sama PRM Sribit dan RSU PKU Muhammadiyah Delanggu.",
                (
                    "Sebagai wujud kepedulian terhadap kesehatan warga, PRM Sribit berkolaborasi "
                    "dengan RSU PKU Muhammadiyah Delanggu menyelenggarakan pemeriksaan kesehatan "
                    "gratis. Kegiatan ini membantu masyarakat memantau kondisi kesehatan sekaligus "
                    "mempererat hubungan sosial antara persyarikatan dan warga.\n\n"
                    "Sumber informasi: website resmi PRM Sribit (prmsribit.or.id)."
                ),
                3,
                ((16, 82, 66), (24, 118, 92), (235, 198, 96)),
                "Layanan Kesehatan",
            ),
            (
                "Pengajian Rutin & Dakwah Jamaah",
                "Pembinaan iman, ilmu, dan silaturahmi warga melalui kajian keislaman bersama Bidang Tabligh.",
                (
                    "Bidang Tabligh PRM Sribit menggerakkan pengajian rutin dan kegiatan dakwah "
                    "jamaah di wilayah Desa Sribit. Kegiatan ini juga mencakup penyelenggaraan "
                    "hari besar Islam seperti Salat Idulfitri di Lapangan Desa Sribit dan pembinaan "
                    "nilai Islam berkemajuan di tengah masyarakat.\n\n"
                    "Sumber informasi: website resmi PRM Sribit (prmsribit.or.id) dan PWM Jawa Tengah."
                ),
                4,
                ((26, 62, 54), (36, 90, 76), (218, 170, 48)),
                "Bidang Tabligh",
            ),
            (
                "Pemberdayaan Ekonomi & Bedug Shadaqah",
                "Penguatan ekonomi umat dan pengelolaan dana sosial produktif oleh Bidang Ekonomi & Kewirausahaan.",
                (
                    "Bidang Ekonomi & Kewirausahaan PRM Sribit menjalankan berbagai inisiatif "
                    "pendanaan mandiri untuk mendukung gerak dakwah dan layanan umat, seperti "
                    "program bedug shadaqah, pengelolaan lahan produktif, serta penguatan kegiatan "
                    "kewirausahaan warga.\n\n"
                    "Sumber informasi: website resmi PRM Sribit (prmsribit.or.id) dan PCM Delanggu."
                ),
                5,
                ((64, 58, 22), (96, 84, 30), (236, 194, 78)),
                "Bidang Ekonomi",
            ),
            (
                "Pendidikan Diniyah & TPQ",
                "Pembinaan karakter islami anak-anak melalui TPQ dan pemanfaatan Gedung Diniyah PRM Sribit.",
                (
                    "PRM Sribit mendukung pendidikan keislaman anak-anak melalui aktivitas Taman "
                    "Pendidikan Al-Qur'an (TPQ) dan pemanfaatan Gedung Diniyah PRM Sribit. Berbagai "
                    "kegiatan edukatif seperti Sribit Berkisah diselenggarakan guna menanamkan "
                    "akhlak mulia secara menyenangkan.\n\n"
                    "Sumber informasi: website resmi PRM Sribit (prmsribit.or.id) dan pemberitaan lokal."
                ),
                6,
                ((22, 72, 62), (34, 102, 88), (222, 178, 62)),
                "Pendidikan Anak",
            ),
        ]
        created_layanan = 0
        for nama, ringkasan, deskripsi, urutan, colors, kicker in layanan_data:
            obj, created = Layanan.objects.get_or_create(
                nama=nama,
                defaults={
                    "ringkasan": ringkasan,
                    "deskripsi": deskripsi,
                    "urutan": urutan,
                },
            )
            if created:
                img = _make_editorial_banner(960, 600, colors[0], colors[1], colors[2], kicker, nama)
                obj.gambar.save(f"layanan-{urutan}.png", img, save=True)
                created_layanan += 1
        self.stdout.write(self.style.SUCCESS(f"  ✓ {created_layanan} layanan/program baru ditambahkan."))

        # 4. BERITA (8 terbit agar pagination 6/halaman berjalan + 1 draf untuk demo /kelola)
        berita_data = [
            (
                "PRM Sribit Raih Juara I Ranting Unggulan CRM Award 2026",
                "Pimpinan Ranting Muhammadiyah Sribit di bawah PCM Delanggu berhasil meraih Juara I kategori Ranting Unggulan pada CRM Award 2026.",
                (
                    "Pimpinan Ranting Muhammadiyah (PRM) Sribit, Kecamatan Delanggu, Kabupaten Klaten, "
                    "menorehkan prestasi membanggakan dengan meraih Juara I kategori Ranting Unggulan "
                    "pada ajang Cabang Ranting dan Masjid (CRM) Award 2026.\n\n"
                    "Keberhasilan ini merupakan buah sinergi pimpinan harian, seluruh bidang kerja "
                    "(Pendidikan, Sosial, Ekonomi & Kewirausahaan, Tabligh, serta Olahraga, Seni, "
                    "dan Budaya), amal usaha, dan dukungan masyarakat Desa Sribit. Berbagai program "
                    "nyata seperti Mobil Layanan Umat, Sribit Menghafal, dan layanan kesehatan gratis "
                    "menjadi pilar penggerak dakwah ranting.\n\n"
                    "Sumber: publikasi resmi PCM Delanggu (https://pcmdelanggu.or.id/)."
                ),
                _aware_dt(2026, 12, 5, 9, 0),
                Berita.Status.TERBIT,
                "Prestasi",
                ((11, 66, 51), (18, 98, 76), (224, 176, 52)),
            ),
            (
                "Jalan Sehat Semarak Milad ke-114 Muhammadiyah di Desa Sribit",
                "PRM Sribit menggelar kegiatan Jalan Sehat Milad ke-114 Muhammadiyah pada Ahad, 22 November 2026 untuk mempererat silaturahmi warga.",
                (
                    "Dalam rangka menyemarakkan Milad ke-114 Muhammadiyah, Pimpinan Ranting "
                    "Muhammadiyah (PRM) Sribit menyelenggarakan kegiatan Jalan Sehat pada Ahad, "
                    "22 November 2026.\n\n"
                    "Kegiatan ini diikuti oleh warga Desa Sribit sebagai wujud dakwah menggembirakan "
                    "yang mengajak masyarakat menerapkan pola hidup sehat sekaligus mempererat "
                    "ukhuwah dan silaturahmi antarwarga.\n\n"
                    "Sumber: publikasi resmi PRM Sribit (https://www.prmsribit.or.id/)."
                ),
                _aware_dt(2026, 11, 23, 8, 30),
                Berita.Status.TERBIT,
                "Milad",
                ((18, 76, 62), (28, 112, 92), (235, 198, 96)),
            ),
            (
                "Pemeriksaan Kesehatan Gratis Bersama RSU PKU Muhammadiyah Delanggu",
                "Sinergi PRM Sribit dan RSU PKU Muhammadiyah Delanggu menghadirkan bakti sosial pemeriksaan kesehatan gratis bagi masyarakat.",
                (
                    "PRM Sribit bersama RSU PKU Muhammadiyah Delanggu berkolaborasi menggelar bakti "
                    "sosial pemeriksaan kesehatan gratis di Desa Sribit. Program ini merupakan bagian "
                    "dari komitmen Bidang Sosial dan layanan kemasyarakatan persyarikatan untuk "
                    "membantu mewujudkan masyarakat yang sehat.\n\n"
                    "Melalui layanan ini, warga mendapatkan akses pemeriksaan dasar sekaligus edukasi "
                    "kesehatan dari tenaga medis RSU PKU Muhammadiyah Delanggu.\n\n"
                    "Sumber: publikasi resmi PRM Sribit (https://www.prmsribit.or.id/)."
                ),
                _aware_dt(2026, 10, 18, 9, 0),
                Berita.Status.TERBIT,
                "Kesehatan",
                ((14, 72, 82), (24, 104, 116), (224, 176, 52)),
            ),
            (
                "Simulasi Pemadam Kebakaran Bersama Damkar Kabupaten Klaten",
                "Meningkatkan kesiapsiagaan bencana, PRM Sribit berkolaborasi dengan Damkar Kabupaten Klaten mengadakan simulasi penanganan kebakaran.",
                (
                    "Pimpinan Ranting Muhammadiyah (PRM) Sribit mengadakan kegiatan simulasi pemadam "
                    "kebakaran bersama petugas Pemadam Kebakaran (Damkar) Kabupaten Klaten.\n\n"
                    "Kegiatan edukatif ini bertujuan membekali warga dengan pengetahuan dasar "
                    "pencegahan bahaya api serta langkah penanganan dini saat terjadi keadaan darurat "
                    "kebakaran di lingkungan permukiman.\n\n"
                    "Sumber: publikasi resmi PRM Sribit (https://www.prmsribit.or.id/)."
                ),
                _aware_dt(2026, 9, 14, 10, 0),
                Berita.Status.TERBIT,
                "Kebencanaan",
                ((72, 46, 28), (112, 68, 38), (235, 190, 74)),
            ),
            (
                "Sribit Berkisah Bersama Anak-Anak TPQ Tanamkan Nilai Islam Sejak Dini",
                "Kegiatan edukatif Sribit Berkisah mengajak santri TPQ belajar nilai-nilai keislaman dan akhlak mulia secara interaktif.",
                (
                    "PRM Sribit terus mendorong penguatan pendidikan karakter islami bagi generasi "
                    "muda melalui program Sribit Berkisah bersama anak-anak Taman Pendidikan Al-Qur'an "
                    "(TPQ).\n\n"
                    "Dengan metode bercerita yang hangat dan mudah dipahami, anak-anak diajak "
                    "mengenal keteladanan Nabi, adab terhadap orang tua, serta semangat berbagi "
                    "kepada sesama sejak usia dini.\n\n"
                    "Sumber: publikasi resmi PRM Sribit (https://www.prmsribit.or.id/)."
                ),
                _aware_dt(2026, 8, 25, 15, 30),
                Berita.Status.TERBIT,
                "Pendidikan",
                ((20, 68, 60), (34, 98, 86), (222, 178, 62)),
            ),
            (
                "Peluncuran Mobil Layanan Umat PRM Sribit dan Lazismu",
                "Kolaborasi PRM Sribit bersama Lazismu menghadirkan armada Mobil Layanan Umat untuk melayani kebutuhan sosial warga.",
                (
                    "Pimpinan Ranting Muhammadiyah (PRM) Sribit bersama Lazismu meluncurkan armada "
                    "Mobil Layanan Umat sebagai penguatan amal sosial tingkat ranting. Fasilitas "
                    "ini dirancang guna membantu kebutuhan mobilitas warga, baik untuk layanan "
                    "kesehatan maupun kegiatan kemanusiaan lainnya.\n\n"
                    "Ketua PRM Sribit, Joko Suseo, A.Md., menegaskan pentingnya pengelolaan layanan "
                    "secara amanah dan terbuka bagi kemaslahatan masyarakat luas.\n\n"
                    "Sumber: publikasi resmi PCM Delanggu (https://pcmdelanggu.or.id/)."
                ),
                _aware_dt(2026, 7, 12, 9, 0),
                Berita.Status.TERBIT,
                "Layanan Umat",
                ((11, 74, 57), (22, 108, 82), (224, 176, 52)),
            ),
            (
                "Program Sribit Menghafal Perkuat Gerakan Literasi Al-Qur'an",
                "Inovasi dakwah pendidikan Sribit Menghafal mendorong masyarakat dan generasi muda akrab dengan hafalan Al-Qur'an.",
                (
                    "Salah satu program unggulan yang menjadi identitas PRM Sribit adalah gerakan "
                    "Sribit Menghafal. Melalui optimalisasi Rumah Qur'an dan pendampingan Bidang "
                    "Pendidikan, program ini mendorong peningkatan budaya membaca dan menghafal "
                    "Al-Qur'an di lingkungan warga.\n\n"
                    "Inisiatif tersebut memperoleh apresiasi positif dari pimpinan persyarikatan "
                    "maupun pemangku kebijakan keagamaan setempat.\n\n"
                    "Sumber: publikasi PCM Delanggu (https://pcmdelanggu.or.id/) dan dokumentasi "
                    "Muhammadiyah Sribit."
                ),
                _aware_dt(2026, 6, 8, 8, 0),
                Berita.Status.TERBIT,
                "Tahfiz",
                ((16, 60, 74), (26, 88, 108), (228, 184, 70)),
            ),
            (
                "Expo Muhammadiyah di Sribit Hadirkan Edukasi Penanganan Api",
                "Gelaran Expo Muhammadiyah di Sribit turut diramaikan tim Damkar Klaten melalui demonstrasi edukasi penanganan kebakaran.",
                (
                    "Ajang Expo Muhammadiyah di Sribit menjadi ruang perjumpaan warga untuk mengenal "
                    "lebih dekat berbagai program dan amal usaha ranting. Kegiatan ini semakin meriah "
                    "dengan kehadiran tim Damkar Kabupaten Klaten yang memberikan edukasi praktis "
                    "mengenai penanganan api dan keselamatan lingkungan.\n\n"
                    "Sumber: publikasi resmi PRM Sribit (https://www.prmsribit.or.id/)."
                ),
                _aware_dt(2026, 5, 19, 9, 30),
                Berita.Status.TERBIT,
                "Kegiatan",
                ((36, 72, 48), (52, 104, 70), (228, 185, 76)),
            ),
            (
                "[Draf] Rancangan Agenda Evaluasi Program Semester Awal 2027",
                "Catatan internal pengurus mengenai rencana evaluasi program bidang pendidikan, sosial, ekonomi, dan tabligh.",
                (
                    "Dokumen draf ini disiapkan untuk rapat koordinasi pimpinan harian dan pengurus "
                    "bidang PRM Sribit pada awal tahun 2027. Konten belum dipublikasikan kepada "
                    "masyarakat umum dan hanya terlihat pada dashboard pengurus /kelola."
                ),
                _aware_dt(2026, 12, 20, 10, 0),
                Berita.Status.DRAF,
                "Internal",
                ((55, 65, 62), (78, 92, 88), (210, 178, 88)),
            ),
        ]
        created_berita = 0
        for idx, (judul, ringkasan, isi, tgl, status_val, kicker, colors) in enumerate(berita_data, start=1):
            obj, created = Berita.objects.get_or_create(
                judul=judul,
                defaults={
                    "ringkasan": ringkasan,
                    "isi": isi,
                    "tanggal_terbit": tgl,
                    "status": status_val,
                },
            )
            if created:
                img = _make_editorial_banner(1120, 630, colors[0], colors[1], colors[2], kicker, judul)
                obj.gambar_sampul.save(f"berita-{idx}.png", img, save=True)
                created_berita += 1
        self.stdout.write(self.style.SUCCESS(f"  ✓ {created_berita} berita baru ditambahkan."))

        # 5. AGENDA (riil terlaksana & jadwal koordinasi mendatang)
        agenda_data = [
            (
                "Pengajian Rutin & Pembinaan Jamaah PRM Sribit",
                _aware_dt(2027, 1, 10, 19, 30),
                "Desa Sribit, Kec. Delanggu, Kab. Klaten",
                "Agenda rutin pembinaan keislaman bersama Bidang Tabligh PRM Sribit. Tanggal dan lokasi pasti mengikuti pengumuman resmi pengurus ranting.",
            ),
            (
                "Pembinaan Rumah Qur'an & Sribit Menghafal",
                _aware_dt(2027, 1, 17, 16, 0),
                "Gedung Diniyah PRM Sribit, Desa Sribit",
                "Sesi pembinaan hafalan dan literasi Al-Qur'an rutin Bidang Pendidikan PRM Sribit. Jadwal rinci mengikuti pengumuman pengurus bidang.",
            ),
            (
                "Rapat Koordinasi Pimpinan & Bidang Kerja PRM Sribit",
                _aware_dt(2027, 2, 7, 19, 30),
                "Sekretariat PRM Sribit, Desa Sribit, Delanggu",
                "Koordinasi lintas bidang (Pendidikan, Sosial, Ekonomi & Kewirausahaan, Tabligh). Tanggal pasti menunggu undangan resmi pimpinan harian.",
            ),
            (
                "Jalan Sehat Semarak Milad ke-114 Muhammadiyah",
                _aware_dt(2026, 11, 22, 6, 30),
                "Desa Sribit, Kec. Delanggu, Kab. Klaten",
                "Kegiatan jalan sehat warga dalam rangka menyemarakkan Milad ke-114 Muhammadiyah (sumber: prmsribit.or.id).",
            ),
            (
                "Pemeriksaan Kesehatan Gratis PRM Sribit x RSU PKU Muhammadiyah Delanggu",
                _aware_dt(2026, 10, 18, 8, 0),
                "Desa Sribit, Kec. Delanggu, Kab. Klaten",
                "Bakti sosial pemeriksaan kesehatan gratis hasil kolaborasi dengan RSU PKU Muhammadiyah Delanggu (sumber: prmsribit.or.id).",
            ),
            (
                "Simulasi Pemadam Kebakaran Bersama Damkar Klaten",
                _aware_dt(2026, 9, 14, 9, 0),
                "Desa Sribit, Kec. Delanggu, Kab. Klaten",
                "Edukasi dan simulasi mitigasi kebakaran bersama Damkar Kabupaten Klaten (sumber: prmsribit.or.id).",
            ),
        ]
        created_agenda = 0
        for nama_kegiatan, waktu_mulai, tempat, keterangan in agenda_data:
            _, created = Agenda.objects.get_or_create(
                nama_kegiatan=nama_kegiatan,
                defaults={
                    "waktu_mulai": waktu_mulai,
                    "tempat": tempat,
                    "keterangan": keterangan,
                },
            )
            if created:
                created_agenda += 1
        self.stdout.write(self.style.SUCCESS(f"  ✓ {created_agenda} agenda baru ditambahkan."))

        # 6. TAUTAN TERKAIT
        tautan_data = [
            ("Website Resmi PRM Sribit", "https://www.prmsribit.or.id/", 1),
            ("PCM Delanggu", "https://pcmdelanggu.or.id/", 2),
            ("PWM Jawa Tengah", "https://pwmjateng.com/", 3),
            ("PP Muhammadiyah", "https://muhammadiyah.or.id/", 4),
        ]
        created_tautan = 0
        for nama, url, urutan in tautan_data:
            _, created = TautanTerkait.objects.get_or_create(
                nama=nama,
                defaults={"url": url, "urutan": urutan},
            )
            if created:
                created_tautan += 1
        self.stdout.write(self.style.SUCCESS(f"  ✓ {created_tautan} tautan terkait ditambahkan."))

        self.stdout.write(self.style.SUCCESS("Seed data PRM Sribit selesai."))
