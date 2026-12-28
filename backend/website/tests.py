"""Pengujian otomatis endpoint REST API Website PRM Sribit."""

from datetime import timedelta
from io import BytesIO

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.urls import reverse
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from website.models import (
    Agenda,
    Berita,
    JenisOrganisasi,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)

User = get_user_model()


def make_test_image(name="sample.png") -> SimpleUploadedFile:
    buf = BytesIO()
    Image.new("RGB", (64, 64), (11, 79, 60)).save(buf, format="PNG")
    return SimpleUploadedFile(name, buf.getvalue(), content_type="image/png")


@override_settings(
    REST_FRAMEWORK={
        "DEFAULT_AUTHENTICATION_CLASSES": [
            "rest_framework_simplejwt.authentication.JWTAuthentication",
        ],
        "DEFAULT_PERMISSION_CLASSES": [
            "rest_framework.permissions.IsAuthenticatedOrReadOnly",
        ],
        "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
        "DEFAULT_THROTTLE_RATES": {"pesan": "100/hour"},
    }
)
class PRMSribitAPITests(APITestCase):
    def setUp(self):
        self.profil = Profil.objects.create(
            nama="Pimpinan Ranting Muhammadiyah Sribit",
            nama_singkat="PRM Sribit",
            jenis=JenisOrganisasi.PRM,
            organisasi_induk="PCM Delanggu",
            tagline="Dakwah Islam Berkemajuan",
            tentang="Profil uji PRM Sribit.",
            sejarah="Sejarah uji PRM Sribit.",
            visi="Visi uji PRM Sribit.",
            misi="Misi pertama\nMisi kedua",
            alamat="Desa Sribit, Delanggu, Klaten",
            angka_1_label="CRM Award",
            angka_1_nilai="Juara I",
            angka_2_label="Bidang",
            angka_2_nilai="5",
            angka_3_label="Program",
            angka_3_nilai="6",
        )
        self.pengurus = Pengurus.objects.create(
            nama="Joko Suseo, A.Md.",
            jabatan="Ketua PRM Sribit",
            bidang="Pimpinan Harian",
            periode="2022–2027",
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama="Mobil Layanan Umat",
            ringkasan="Layanan transportasi sosial PRM Sribit bersama Lazismu.",
            deskripsi="Deskripsi lengkap layanan transportasi sosial umat.",
            urutan=1,
        )
        self.berita_terbit = Berita.objects.create(
            judul="PRM Sribit Raih Juara I CRM Award",
            ringkasan="Prestasi membanggakan ranting unggulan tingkat nasional.",
            isi="Isi lengkap berita mengenai capaian Juara I PRM Sribit pada CRM Award 2026.",
            tanggal_terbit=timezone.now() - timedelta(days=2),
            status=Berita.Status.TERBIT,
        )
        self.berita_draf = Berita.objects.create(
            judul="Berita Draf Internal",
            ringkasan="Berita ini masih berupa draf dan belum terbit.",
            isi="Isi lengkap berita draf yang tidak boleh tampil ke publik.",
            tanggal_terbit=timezone.now() - timedelta(days=1),
            status=Berita.Status.DRAF,
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Terjadwal Masa Depan",
            ringkasan="Berita ini dijadwalkan terbit beberapa hari mendatang.",
            isi="Isi lengkap berita masa depan yang belum boleh diakses publik.",
            tanggal_terbit=timezone.now() + timedelta(days=5),
            status=Berita.Status.TERBIT,
        )
        self.agenda_mendatang = Agenda.objects.create(
            nama_kegiatan="Pengajian Mendatang",
            waktu_mulai=timezone.now() + timedelta(days=7),
            tempat="Desa Sribit",
            keterangan="Pengajian rutin warga.",
        )
        self.agenda_selesai = Agenda.objects.create(
            nama_kegiatan="Jalan Sehat Selesai",
            waktu_mulai=timezone.now() - timedelta(days=10),
            tempat="Desa Sribit",
            keterangan="Jalan sehat Milad Muhammadiyah.",
        )
        self.tautan = TautanTerkait.objects.create(
            nama="PP Muhammadiyah",
            url="https://muhammadiyah.or.id/",
            urutan=1,
        )
        self.staff_user = User.objects.create_user(
            username="pengurus",
            email="pengurus@example.com",
            password="PasswordKuat123!",
            is_staff=True,
        )
        self.superuser = User.objects.create_user(
            username="admin",
            email="admin@example.com",
            password="AdminKuat123!",
            is_staff=True,
            is_superuser=True,
        )
        self.regular_user = User.objects.create_user(
            username="warga",
            email="warga@example.com",
            password="PasswordKuat123!",
            is_staff=False,
        )

    def test_backend_root_redirects_to_swagger_docs(self):
        res = self.client.get("/")
        self.assertRedirects(res, reverse("swagger-ui"), fetch_redirect_response=False)

    def test_dokumentasi_endpoint_token_menggunakan_bahasa_indonesia(self):
        res = self.client.get(reverse("schema"))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        token_operation = res.data["paths"]["/api/auth/token/"]["post"]
        self.assertEqual(
            token_operation["summary"],
            "Memperoleh token akses dan token refresh",
        )
        self.assertEqual(token_operation["tags"], ["Autentikasi"])

    def _get_token(self, username: str, password: str) -> str:
        res = self.client.post(
            reverse("token_obtain_pair"),
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        return res.data["access"]

    def test_semua_endpoint_publik_merespons_200(self):
        urls = [
            reverse("profil"),
            reverse("pengurus-list"),
            reverse("layanan-list"),
            reverse("layanan-detail", kwargs={"slug": self.layanan.slug}),
            reverse("berita-list"),
            reverse("berita-detail", kwargs={"slug": self.berita_terbit.slug}),
            f"{reverse('agenda-list')}?waktu=akan-datang",
            f"{reverse('agenda-list')}?waktu=selesai",
            reverse("tautan-list"),
            reverse("schema"),
            reverse("swagger-ui"),
        ]
        for url in urls:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, f"Gagal pada {url}")

        # Pastikan /api/profil/ berupa satu objek JSON (bukan list)
        profil_res = self.client.get(reverse("profil"))
        self.assertIsInstance(profil_res.data, dict)
        self.assertEqual(profil_res.data["nama_singkat"], "PRM Sribit")

    def test_berita_draf_dan_masa_depan_disembunyikan(self):
        list_res = self.client.get(reverse("berita-list"))
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in list_res.data["results"]]
        self.assertIn(self.berita_terbit.slug, slugs)
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        res_draf = self.client.get(reverse("berita-detail", kwargs={"slug": self.berita_draf.slug}))
        res_future = self.client.get(reverse("berita-detail", kwargs={"slug": self.berita_masa_depan.slug}))
        self.assertEqual(res_draf.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(res_future.status_code, status.HTTP_404_NOT_FOUND)

    def test_post_pesan_valid_mengembalikan_201(self):
        payload = {
            "nama": "Budi Santoso",
            "email": "budi@example.com",
            "subjek": "Pertanyaan Jadwal Pengajian",
            "pesan": "Assalamualaikum, mohon informasi jadwal pengajian rutin PRM Sribit bulan depan.",
        }
        res = self.client.post(reverse("pesan-list"), payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)
        self.assertFalse(PesanMasuk.objects.first().sudah_dibaca)

    def test_post_pesan_tidak_valid_mengembalikan_400(self):
        payload = {
            "nama": "A",
            "email": "bukan-email",
            "subjek": "Hai",
            "pesan": "Terlalu pendek.",
        }
        res = self.client.post(reverse("pesan-list"), payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("nama", res.data)
        self.assertIn("email", res.data)
        self.assertIn("subjek", res.data)
        self.assertIn("pesan", res.data)

    def test_kelola_berita_tanpa_token_mengembalikan_401(self):
        res = self.client.get(reverse("kelola-berita-list"))
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_kelola_berita_staf_201_dan_non_staf_403(self):
        payload = {
            "judul": "Berita Baru Dari Pengurus",
            "ringkasan": "Ringkasan berita baru minimal lima belas karakter.",
            "isi": "Isi berita baru yang ditulis langsung oleh pengurus PRM Sribit melalui API.",
            "status": Berita.Status.TERBIT,
            "gambar_sampul": make_test_image("sampul-uji.png"),
        }

        # Non-staf harus 403
        user_token = self._get_token("warga", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {user_token}")
        res_forbidden = self.client.post(reverse("kelola-berita-list"), payload, format="multipart")
        self.assertEqual(res_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # Staf harus 201
        staff_token = self._get_token("pengurus", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")
        payload["gambar_sampul"] = make_test_image("sampul-staf.png")
        res_created = self.client.post(reverse("kelola-berita-list"), payload, format="multipart")
        self.assertEqual(res_created.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res_created.data["gambar_sampul"].startswith("http"))

    def test_slug_unik_otomatis_saat_judul_sama(self):
        b1 = Berita.objects.create(
            judul="Judul Duplikat Sama",
            ringkasan="Ringkasan pertama yang cukup panjang.",
            isi="Isi berita pertama yang ditulis untuk menguji slug unik otomatis.",
        )
        b2 = Berita.objects.create(
            judul="Judul Duplikat Sama",
            ringkasan="Ringkasan kedua yang cukup panjang.",
            isi="Isi berita kedua yang ditulis untuk menguji slug unik otomatis.",
        )
        self.assertNotEqual(b1.slug, b2.slug)
        self.assertTrue(b2.slug.startswith(b1.slug))

    def test_kelola_pesan_tidak_bisa_dibuat_atau_diubah_isinya(self):
        pesan = PesanMasuk.objects.create(
            nama="Warga Sribit",
            email="warga@example.com",
            subjek="Usulan Kegiatan",
            pesan="Mohon diadakan kerja bakti kebersihan lingkungan secara berkala di desa.",
        )
        staff_token = self._get_token("pengurus", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")

        # POST tidak diizinkan (405)
        res_post = self.client.post(
            reverse("kelola-pesan-list"),
            {"nama": "X", "email": "x@example.com", "subjek": "Subjek", "pesan": "Pesan baru panjang sekali."},
            format="json",
        )
        self.assertEqual(res_post.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        # PATCH hanya mengubah sudah_dibaca, isi pesan tetap utuh
        res_patch = self.client.patch(
            reverse("kelola-pesan-detail", kwargs={"pk": pesan.pk}),
            {"sudah_dibaca": True, "pesan": "Percobaan mengubah isi pesan"},
            format="json",
        )
        self.assertEqual(res_patch.status_code, status.HTTP_200_OK)
        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)
        self.assertNotEqual(pesan.pesan, "Percobaan mengubah isi pesan")

    def test_kelola_pesan_dapat_dihapus_oleh_staf(self):
        pesan = PesanMasuk.objects.create(
            nama="Warga Sribit",
            email="warga@example.com",
            subjek="Pesan Uji Hapus",
            pesan="Pesan ini dibuat untuk menguji fitur hapus pesan oleh pengurus staf.",
        )

        # Tanpa token -> 401
        res_unauth = self.client.delete(reverse("kelola-pesan-detail", kwargs={"pk": pesan.pk}))
        self.assertEqual(res_unauth.status_code, status.HTTP_401_UNAUTHORIZED)

        # Non-staf -> 403
        user_token = self._get_token("warga", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {user_token}")
        res_forbidden = self.client.delete(reverse("kelola-pesan-detail", kwargs={"pk": pesan.pk}))
        self.assertEqual(res_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        # Staf -> 204 dan terhapus dari database
        staff_token = self._get_token("pengurus", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")
        res_deleted = self.client.delete(reverse("kelola-pesan-detail", kwargs={"pk": pesan.pk}))
        self.assertEqual(res_deleted.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(PesanMasuk.objects.filter(pk=pesan.pk).exists())

    def test_staff_can_manage_agenda_layanan_pengurus_and_links(self):
        routes = [
            (
                "kelola-agenda",
                {
                    "nama_kegiatan": "Pengajian Bulanan",
                    "waktu_mulai": (timezone.now() + timedelta(days=8)).isoformat(),
                    "tempat": "Balai Desa Sribit",
                    "keterangan": "Pengajian warga dan keluarga.",
                },
                {"tempat": "Masjid Sribit"},
            ),
            (
                "kelola-layanan",
                {
                    "nama": "Layanan Ambulan",
                    "ringkasan": "Layanan transportasi kesehatan untuk warga.",
                    "deskripsi": "Informasi lengkap tentang layanan kesehatan warga.",
                    "urutan": 2,
                },
                {"urutan": 3},
            ),
            (
                "kelola-pengurus",
                {
                    "nama": "Ahmad Pengurus",
                    "jabatan": "Sekretaris",
                    "bidang": "Pimpinan Harian",
                    "periode": "2022-2027",
                    "urutan": 2,
                },
                {"jabatan": "Wakil Sekretaris"},
            ),
            (
                "kelola-tautan",
                {
                    "nama": "PWM Jawa Tengah",
                    "url": "https://pwmjateng.com/",
                    "urutan": 2,
                },
                {"urutan": 3},
            ),
        ]
        staff_token = self._get_token("pengurus", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")

        for route, payload, changes in routes:
            with self.subTest(route=route):
                created = self.client.post(reverse(f"{route}-list"), payload, format="json")
                self.assertEqual(created.status_code, status.HTTP_201_CREATED)
                detail_url = reverse(
                    f"{route}-detail",
                    kwargs={"pk": created.data["id"]},
                )
                updated = self.client.patch(detail_url, changes, format="json")
                self.assertEqual(updated.status_code, status.HTTP_200_OK)
                for field, value in changes.items():
                    self.assertEqual(updated.data[field], value)
                deleted = self.client.delete(detail_url)
                self.assertEqual(deleted.status_code, status.HTTP_204_NO_CONTENT)

        regular_token = self._get_token("warga", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {regular_token}")
        forbidden = self.client.post(
            reverse("kelola-agenda-list"),
            routes[0][1],
            format="json",
        )
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_can_update_single_organization_profile(self):
        staff_token = self._get_token("pengurus", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")

        updated = self.client.patch(
            reverse("kelola-profil"),
            {"tagline": "Dakwah berkemajuan untuk seluruh warga."},
            format="json",
        )
        self.assertEqual(updated.status_code, status.HTTP_200_OK)
        self.assertEqual(
            updated.data["tagline"],
            "Dakwah berkemajuan untuk seluruh warga.",
        )

        duplicate = self.client.post(
            reverse("kelola-profil"),
            {"nama": "Profil Duplikat"},
            format="json",
        )
        self.assertEqual(duplicate.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(Profil.objects.count(), 1)

    def test_superuser_can_manage_groups_and_users(self):
        self.client.credentials()
        staff_token = self._get_token("pengurus", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")
        forbidden = self.client.get(reverse("kelola-pengguna-list"))
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        superuser_token = self._get_token("admin", "AdminKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {superuser_token}")
        permission = Permission.objects.order_by("id").first()
        created_group = self.client.post(
            reverse("kelola-grup-list"),
            {"name": "Editor Konten", "permissions": [permission.pk]},
            format="json",
        )
        self.assertEqual(created_group.status_code, status.HTTP_201_CREATED)
        self.assertEqual(created_group.data["permissions"], [permission.pk])

        created_user = self.client.post(
            reverse("kelola-pengguna-list"),
            {
                "username": "editor",
                "email": "editor@example.com",
                "first_name": "Editor",
                "last_name": "Sribit",
                "password": "River-Strong-2026!",
                "is_active": True,
                "is_staff": False,
                "is_superuser": False,
                "groups": [created_group.data["id"]],
            },
            format="json",
        )
        self.assertEqual(created_user.status_code, status.HTTP_201_CREATED)
        self.assertNotIn("password", created_user.data)
        editor = User.objects.get(username="editor")
        self.assertTrue(editor.check_password("River-Strong-2026!"))
        self.assertEqual(list(editor.groups.values_list("id", flat=True)), [created_group.data["id"]])

        self_delete = self.client.delete(
            reverse("kelola-pengguna-detail", kwargs={"pk": self.superuser.pk})
        )
        self.assertEqual(self_delete.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertTrue(User.objects.filter(pk=self.superuser.pk).exists())
