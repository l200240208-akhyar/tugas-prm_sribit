"""Views API tingkat proyek dengan dokumentasi berbahasa Indonesia."""

from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework_simplejwt.views import (
    TokenObtainPairView as SimpleJWTTokenObtainPairView,
    TokenRefreshView as SimpleJWTTokenRefreshView,
)


@extend_schema_view(
    post=extend_schema(
        tags=["Autentikasi"],
        summary="Memperoleh token akses dan token refresh",
        description=(
            "Autentikasi menggunakan nama pengguna dan kata sandi. "
            "Respons berisi token akses untuk mengakses endpoint yang dilindungi "
            "dan token refresh untuk memperbarui token akses."
        ),
    )
)
class TokenObtainPairView(SimpleJWTTokenObtainPairView):
    pass


@extend_schema_view(
    post=extend_schema(
        tags=["Autentikasi"],
        summary="Memperbarui token akses",
        description="Tukar token refresh yang valid untuk mendapatkan token akses baru.",
    )
)
class TokenRefreshView(SimpleJWTTokenRefreshView):
    pass
