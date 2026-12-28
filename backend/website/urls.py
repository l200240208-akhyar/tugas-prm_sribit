"""Routing endpoint REST API aplikasi website."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AgendaViewSet,
    AgendaKelolaViewSet,
    BeritaKelolaViewSet,
    BeritaPublicViewSet,
    GroupKelolaViewSet,
    LayananViewSet,
    LayananKelolaViewSet,
    MeAPIView,
    PermissionKelolaViewSet,
    PengurusKelolaViewSet,
    PengurusViewSet,
    PesanCreateViewSet,
    PesanKelolaViewSet,
    ProfilAPIView,
    ProfilKelolaAPIView,
    TautanTerkaitViewSet,
    TautanTerkaitKelolaViewSet,
    UserKelolaViewSet,
)

router = DefaultRouter()
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaPublicViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanTerkaitViewSet, basename="tautan")
router.register("pesan", PesanCreateViewSet, basename="pesan")

router.register("kelola/berita", BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/agenda", AgendaKelolaViewSet, basename="kelola-agenda")
router.register("kelola/layanan", LayananKelolaViewSet, basename="kelola-layanan")
router.register("kelola/pengurus", PengurusKelolaViewSet, basename="kelola-pengurus")
router.register("kelola/tautan", TautanTerkaitKelolaViewSet, basename="kelola-tautan")
router.register("kelola/pesan", PesanKelolaViewSet, basename="kelola-pesan")
router.register("kelola/pengguna", UserKelolaViewSet, basename="kelola-pengguna")
router.register("kelola/grup", GroupKelolaViewSet, basename="kelola-grup")
router.register("kelola/izin", PermissionKelolaViewSet, basename="kelola-izin")

urlpatterns = [
    path("profil/", ProfilAPIView.as_view(), name="profil"),
    path("kelola/me/", MeAPIView.as_view(), name="kelola-me"),
    path("kelola/profil/", ProfilKelolaAPIView.as_view(), name="kelola-profil"),
    path("", include(router.urls)),
]
