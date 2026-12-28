"""Routing endpoint REST API aplikasi website."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AgendaViewSet,
    BeritaKelolaViewSet,
    BeritaPublicViewSet,
    LayananViewSet,
    MeAPIView,
    PengurusViewSet,
    PesanCreateViewSet,
    PesanKelolaViewSet,
    ProfilAPIView,
    TautanTerkaitViewSet,
)

router = DefaultRouter()
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaPublicViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanTerkaitViewSet, basename="tautan")
router.register("pesan", PesanCreateViewSet, basename="pesan")

router.register("kelola/berita", BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/pesan", PesanKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("profil/", ProfilAPIView.as_view(), name="profil"),
    path("kelola/me/", MeAPIView.as_view(), name="kelola-me"),
    path("", include(router.urls)),
]
