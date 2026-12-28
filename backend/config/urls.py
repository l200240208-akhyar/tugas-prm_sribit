"""Konfigurasi URL utama backend Website PRM Sribit."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.generic import RedirectView
from django.views.static import serve
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from config.api_views import TokenObtainPairView, TokenRefreshView

admin.site.site_header = "Admin Website PRM Sribit"
admin.site.site_title = "Admin PRM Sribit"
admin.site.index_title = "Panel Pengelolaan Konten PRM Sribit"

urlpatterns = [
    path("", RedirectView.as_view(pattern_name="swagger-ui", permanent=False), name="backend-root"),
    path("admin/", admin.site.urls),
    # Autentikasi JWT (header Authorization: Bearer <token>)
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # Dokumentasi OpenAPI & Swagger UI
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    # Endpoint aplikasi
    path("api/", include("website.urls")),
]

# Penyajian file media lokal saat tidak memakai object storage (mis. pengembangan & Docker Compose)
if not getattr(settings, "USE_S3_STORAGE", False):
    if settings.DEBUG:
        urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    else:
        urlpatterns += [
            re_path(
                r"^media/(?P<path>.*)$",
                serve,
                {"document_root": settings.MEDIA_ROOT},
            )
        ]
