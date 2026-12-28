"""Serializers DRF untuk semua resource Website PRM Sribit."""

from rest_framework import serializers

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


def absolute_media_url(serializer: serializers.Serializer, file_field) -> str | None:
    """Mengembalikan URL absolut agar langsung dapat dipakai frontend lintas domain."""
    if not file_field:
        return None
    url = file_field.url
    if url.startswith(("http://", "https://")):
        return url
    request = serializer.context.get("request")
    if request is not None:
        return request.build_absolute_uri(url)
    return url


class ProfilSerializer(serializers.ModelSerializer):
    gambar_utama = serializers.SerializerMethodField()
    misi_list = serializers.ListField(read_only=True)
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "gambar_utama",
            "angka_1_label",
            "angka_1_nilai",
            "angka_2_label",
            "angka_2_nilai",
            "angka_3_label",
            "angka_3_nilai",
            "angka_penting",
            "diperbarui_pada",
        ]

    def get_gambar_utama(self, obj: Profil) -> str | None:
        return absolute_media_url(self, obj.gambar_utama)

    def get_angka_penting(self, obj: Profil) -> list[dict[str, str]]:
        return [
            {"label": obj.angka_1_label, "nilai": obj.angka_1_nilai},
            {"label": obj.angka_2_label, "nilai": obj.angka_2_nilai},
            {"label": obj.angka_3_label, "nilai": obj.angka_3_nilai},
        ]


class PengurusSerializer(serializers.ModelSerializer):
    foto = serializers.SerializerMethodField()

    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "bidang", "periode", "foto", "urutan"]

    def get_foto(self, obj: Pengurus) -> str | None:
        return absolute_media_url(self, obj.foto)


class LayananSerializer(serializers.ModelSerializer):
    gambar = serializers.SerializerMethodField()

    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]

    def get_gambar(self, obj: Layanan) -> str | None:
        return absolute_media_url(self, obj.gambar)


class BeritaPublicSerializer(serializers.ModelSerializer):
    gambar_sampul = serializers.SerializerMethodField()

    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
        ]

    def get_gambar_sampul(self, obj: Berita) -> str | None:
        return absolute_media_url(self, obj.gambar_sampul)


class BeritaKelolaSerializer(serializers.ModelSerializer):
    """Serializer CRUD berita untuk staf (mendukung unggah gambar multipart)."""

    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
            "dibuat_pada",
            "diperbarui_pada",
        ]
        read_only_fields = ["id", "dibuat_pada", "diperbarui_pada"]

    def validate_judul(self, value: str) -> str:
        clean = value.strip()
        if len(clean) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return clean

    def validate_ringkasan(self, value: str) -> str:
        clean = value.strip()
        if len(clean) < 15:
            raise serializers.ValidationError("Ringkasan berita minimal 15 karakter.")
        return clean

    def validate_isi(self, value: str) -> str:
        clean = value.strip()
        if len(clean) < 30:
            raise serializers.ValidationError("Isi berita minimal 30 karakter.")
        return clean

    def validate_gambar_sampul(self, value):
        if value and value.size > 4 * 1024 * 1024:
            raise serializers.ValidationError("Ukuran gambar sampul maksimal 4 MB.")
        return value

    def to_representation(self, instance: Berita) -> dict:
        data = super().to_representation(instance)
        data["gambar_sampul"] = absolute_media_url(self, instance.gambar_sampul)
        return data


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]


class PesanMasukCreateSerializer(serializers.ModelSerializer):
    """Serializer untuk formulir kontak publik (POST /api/pesan/)."""

    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]
        read_only_fields = ["id", "waktu_kirim"]

    def validate_nama(self, value: str) -> str:
        clean = value.strip()
        if len(clean) < 2:
            raise serializers.ValidationError("Nama minimal terdiri dari 2 karakter.")
        return clean

    def validate_subjek(self, value: str) -> str:
        clean = value.strip()
        if len(clean) < 5:
            raise serializers.ValidationError("Subjek minimal terdiri dari 5 karakter.")
        return clean

    def validate_pesan(self, value: str) -> str:
        clean = value.strip()
        if len(clean) < 20:
            raise serializers.ValidationError("Pesan minimal terdiri dari 20 karakter.")
        return clean


class PesanMasukKelolaSerializer(serializers.ModelSerializer):
    """Serializer khusus staf: hanya field sudah_dibaca yang dapat diubah."""

    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]

    def validate_url(self, value: str) -> str:
        if not value.startswith(("http://", "https://")):
            raise serializers.ValidationError("URL harus diawali http:// atau https://.")
        return value
