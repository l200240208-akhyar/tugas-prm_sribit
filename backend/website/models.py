"""Model data untuk Website Pimpinan Ranting Muhammadiyah (PRM) Sribit."""

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def generate_unique_slug(model_cls, value: str, instance_pk=None) -> str:
    """Membuat slug unik otomatis; menambahkan akhiran angka jika sudah dipakai."""
    base_slug = slugify(value) or "item"
    max_length = model_cls._meta.get_field("slug").max_length
    base_slug = base_slug[: max_length - 10]
    slug = base_slug
    counter = 2

    queryset = model_cls.objects.all()
    if instance_pk is not None:
        queryset = queryset.exclude(pk=instance_pk)

    while queryset.filter(slug=slug).exists():
        suffix = f"-{counter}"
        slug = f"{base_slug[: max_length - len(suffix)]}{suffix}"
        counter += 1
    return slug


class JenisOrganisasi(models.TextChoices):
    PRM = "PRM", "PRM"
    AUM_PENDIDIKAN = "AUM pendidikan", "AUM pendidikan"
    AUM_KESEHATAN = "AUM kesehatan", "AUM kesehatan"
    AUM_SOSIAL = "AUM sosial", "AUM sosial"
    AUM_EKONOMI = "AUM ekonomi", "AUM ekonomi"
    AUM_LAINNYA = "AUM lainnya", "AUM lainnya"


class Profil(models.Model):
    """Profil tunggal organisasi (hanya boleh ada satu baris)."""

    nama = models.CharField(max_length=150)
    nama_singkat = models.CharField(max_length=60)
    jenis = models.CharField(
        max_length=30,
        choices=JenisOrganisasi.choices,
        default=JenisOrganisasi.PRM,
    )
    organisasi_induk = models.CharField(max_length=150)
    tagline = models.CharField(max_length=255)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text="Tulis satu misi per baris.")
    alamat = models.TextField()
    telepon = models.CharField(max_length=80, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=150, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True, null=True)

    angka_1_label = models.CharField(max_length=80)
    angka_1_nilai = models.CharField(max_length=40)
    angka_2_label = models.CharField(max_length=80)
    angka_2_nilai = models.CharField(max_length=40)
    angka_3_label = models.CharField(max_length=80)
    angka_3_nilai = models.CharField(max_length=40)

    diperbarui_pada = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profil Organisasi"
        verbose_name_plural = "Profil Organisasi"

    def __str__(self) -> str:
        return self.nama

    def clean(self) -> None:
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Profil organisasi hanya boleh memiliki satu baris data.")

    def save(self, *args, **kwargs) -> None:
        self.full_clean()
        super().save(*args, **kwargs)

    @property
    def misi_list(self) -> list[str]:
        return [baris.strip() for baris in self.misi.splitlines() if baris.strip()]


class Pengurus(models.Model):
    """Susunan pimpinan dan pengurus bidang PRM Sribit."""

    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    bidang = models.CharField(max_length=100, default="Pimpinan Harian")
    periode = models.CharField(max_length=40, default="2022–2027")
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Pengurus"
        verbose_name_plural = "Pengurus"
        ordering = ["urutan", "id"]

    def __str__(self) -> str:
        return f"{self.nama} — {self.jabatan}"


class Layanan(models.Model):
    """Layanan umat, dakwah, dan program kerja PRM Sribit."""

    nama = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    ringkasan = models.CharField(max_length=280)
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Layanan / Program"
        verbose_name_plural = "Layanan / Program"
        ordering = ["urutan", "nama"]

    def __str__(self) -> str:
        return self.nama

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = generate_unique_slug(Layanan, self.nama, self.pk)
        super().save(*args, **kwargs)


class BeritaQuerySet(models.QuerySet):
    """QuerySet khusus untuk penyaringan berita terbit."""

    def terbit(self):
        return self.filter(
            status=Berita.Status.TERBIT,
            tanggal_terbit__lte=timezone.now(),
        )


class BeritaManager(models.Manager.from_queryset(BeritaQuerySet)):
    """Custom manager berita agar endpoint publik cukup memanggil Berita.objects.terbit()."""


class Berita(models.Model):
    """Artikel berita kegiatan dan informasi PRM Sribit."""

    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=320)
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.DRAF,
    )
    dibuat_pada = models.DateTimeField(auto_now_add=True)
    diperbarui_pada = models.DateTimeField(auto_now=True)

    objects = BeritaManager()

    class Meta:
        verbose_name = "Berita"
        verbose_name_plural = "Berita"
        ordering = ["-tanggal_terbit", "-id"]

    def __str__(self) -> str:
        return self.judul

    def save(self, *args, **kwargs) -> None:
        if not self.slug:
            self.slug = generate_unique_slug(Berita, self.judul, self.pk)
        super().save(*args, **kwargs)


class Agenda(models.Model):
    """Agenda kegiatan yang akan datang maupun yang sudah terlaksana."""

    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=200)
    keterangan = models.TextField()

    class Meta:
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"
        ordering = ["waktu_mulai", "id"]

    def __str__(self) -> str:
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    """Pesan yang dikirim masyarakat melalui formulir kontak."""

    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=180)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"
        ordering = ["-waktu_kirim", "-id"]

    def __str__(self) -> str:
        return f"{self.subjek} — {self.nama}"


class TautanTerkait(models.Model):
    """Tautan resmi ke organisasi induk dan amal usaha terkait."""

    nama = models.CharField(max_length=120)
    url = models.URLField(max_length=255)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"
        ordering = ["urutan", "nama"]

    def __str__(self) -> str:
        return self.nama
