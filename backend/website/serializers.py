"""Serializers DRF untuk semua resource Website PRM Sribit."""

from django.contrib.auth import get_user_model, password_validation
from django.contrib.auth.models import Group, Permission
from django.core.exceptions import ValidationError as DjangoValidationError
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

User = get_user_model()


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


class AgendaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]
        read_only_fields = ["id"]


class PengurusKelolaSerializer(serializers.ModelSerializer):
    foto = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "bidang", "periode", "foto", "urutan"]
        read_only_fields = ["id"]

    def validate_foto(self, value):
        if value and value.size > 4 * 1024 * 1024:
            raise serializers.ValidationError("Ukuran foto maksimal 4 MB.")
        return value

    def to_representation(self, instance: Pengurus) -> dict:
        data = super().to_representation(instance)
        data["foto"] = absolute_media_url(self, instance.foto)
        return data


class LayananKelolaSerializer(serializers.ModelSerializer):
    gambar = serializers.ImageField(required=False, allow_null=True)
    slug = serializers.SlugField(required=False, allow_blank=True)

    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]
        read_only_fields = ["id"]

    def validate_gambar(self, value):
        if value and value.size > 4 * 1024 * 1024:
            raise serializers.ValidationError("Ukuran gambar maksimal 4 MB.")
        return value

    def to_representation(self, instance: Layanan) -> dict:
        data = super().to_representation(instance)
        data["gambar"] = absolute_media_url(self, instance.gambar)
        return data


class ProfilKelolaSerializer(serializers.ModelSerializer):
    gambar_utama = serializers.ImageField(required=False, allow_null=True)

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
            "diperbarui_pada",
        ]
        read_only_fields = ["id", "diperbarui_pada"]

    def validate_gambar_utama(self, value):
        if value and value.size > 4 * 1024 * 1024:
            raise serializers.ValidationError("Ukuran gambar utama maksimal 4 MB.")
        return value

    def to_representation(self, instance: Profil) -> dict:
        data = super().to_representation(instance)
        data["gambar_utama"] = absolute_media_url(self, instance.gambar_utama)
        return data


class TautanTerkaitKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]
        read_only_fields = ["id"]

    def validate_url(self, value: str) -> str:
        if not value.startswith(("http://", "https://")):
            raise serializers.ValidationError("URL harus diawali http:// atau https://.")
        return value


class GroupKelolaSerializer(serializers.ModelSerializer):
    permissions = serializers.PrimaryKeyRelatedField(
        queryset=Permission.objects.all(),
        many=True,
        required=False,
    )

    class Meta:
        model = Group
        fields = ["id", "name", "permissions"]
        read_only_fields = ["id"]


class PermissionKelolaSerializer(serializers.ModelSerializer):
    app_label = serializers.CharField(source="content_type.app_label", read_only=True)
    model = serializers.CharField(source="content_type.model", read_only=True)

    class Meta:
        model = Permission
        fields = ["id", "name", "codename", "app_label", "model"]


class UserKelolaSerializer(serializers.ModelSerializer):
    groups = serializers.PrimaryKeyRelatedField(
        queryset=Group.objects.all(),
        many=True,
        required=False,
    )
    password = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=False,
        trim_whitespace=False,
        min_length=8,
    )

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "is_active",
            "is_staff",
            "is_superuser",
            "groups",
            "password",
            "last_login",
            "date_joined",
        ]
        read_only_fields = ["id", "last_login", "date_joined"]

    def validate(self, attrs):
        password = attrs.get("password")
        if self.instance is None and not password:
            raise serializers.ValidationError({"password": "Kata sandi wajib diisi."})
        if password:
            candidate = self.instance or User(
                **{
                    key: value
                    for key, value in attrs.items()
                    if key not in {"password", "groups"}
                }
            )
            try:
                password_validation.validate_password(password, user=candidate)
            except DjangoValidationError as exc:
                raise serializers.ValidationError({"password": exc.messages}) from exc

        request = self.context.get("request")
        if self.instance and request and request.user.pk == self.instance.pk:
            for field in ("is_active", "is_staff", "is_superuser"):
                if field in attrs and attrs[field] != getattr(self.instance, field):
                    raise serializers.ValidationError(
                        {field: "Anda tidak dapat mengubah status akun yang sedang digunakan."}
                    )

        if self.instance and self.instance.is_superuser and self.instance.is_active:
            disabling = attrs.get("is_active", True) is False or attrs.get(
                "is_superuser", True
            ) is False
            has_other_superuser = User.objects.filter(
                is_active=True,
                is_superuser=True,
            ).exclude(pk=self.instance.pk).exists()
            if disabling and not has_other_superuser:
                raise serializers.ValidationError(
                    {"is_superuser": "Superuser aktif terakhir tidak dapat dinonaktifkan."}
                )
        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        groups = validated_data.pop("groups", [])
        user = User.objects.create_user(password=password, **validated_data)
        user.groups.set(groups)
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        groups = validated_data.pop("groups", None)
        user = super().update(instance, validated_data)
        if password:
            user.set_password(password)
            user.save(update_fields=["password"])
        if groups is not None:
            user.groups.set(groups)
        return user
