"""Registrasi panel admin Django untuk Website PRM Sribit."""

from django.contrib import admin

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "jenis", "organisasi_induk", "email", "diperbarui_pada")
    readonly_fields = ("diperbarui_pada",)

    def has_add_permission(self, request):
        if Profil.objects.exists():
            return False
        return super().has_add_permission(request)

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("urutan", "nama", "jabatan", "bidang", "periode")
    list_display_links = ("nama",)
    list_filter = ("bidang", "periode")
    search_fields = ("nama", "jabatan", "bidang")
    ordering = ("urutan", "id")


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("urutan", "nama", "slug", "ringkasan")
    list_display_links = ("nama",)
    search_fields = ("nama", "ringkasan", "deskripsi")
    prepopulated_fields = {"slug": ("nama",)}
    ordering = ("urutan", "nama")


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit", "diperbarui_pada")
    list_filter = ("status", "tanggal_terbit")
    search_fields = ("judul", "ringkasan", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"
    ordering = ("-tanggal_terbit", "-id")


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    list_filter = ("waktu_mulai",)
    search_fields = ("nama_kegiatan", "tempat", "keterangan")
    date_hierarchy = "waktu_mulai"
    ordering = ("-waktu_mulai",)


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    search_fields = ("nama", "email", "subjek", "pesan")
    readonly_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim")
    ordering = ("-waktu_kirim",)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("urutan", "nama", "url")
    list_display_links = ("nama",)
    search_fields = ("nama", "url")
    ordering = ("urutan", "nama")
