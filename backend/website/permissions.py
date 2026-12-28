"""Custom permission classes untuk endpoint publik dan dashboard pengurus."""

from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsStaffMember(BasePermission):
    """Hanya mengizinkan pengguna terautentikasi dengan status staf (is_staff=True)."""

    message = "Akses ditolak. Hanya pengguna staf yang dapat mengelola resource ini."

    def has_permission(self, request, view) -> bool:
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )


class IsSuperuserMember(BasePermission):
    """Hanya superuser terautentikasi yang dapat mengelola akun dan grup."""

    message = "Akses ditolak. Hanya superuser yang dapat mengelola akun dan grup."

    def has_permission(self, request, view) -> bool:
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_superuser
        )


class ReadOnlyOrStaff(BasePermission):
    """Siapa pun boleh membaca (GET/HEAD/OPTIONS); perubahan hanya oleh staf."""

    message = "Hanya staf yang diizinkan melakukan perubahan data."

    def has_permission(self, request, view) -> bool:
        if request.method in SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
