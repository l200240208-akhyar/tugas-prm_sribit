"""Views dan ViewSets DRF untuk Website PRM Sribit."""

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group, Permission
from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, mixins, serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.generics import GenericAPIView
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)
from .pagination import BeritaPagination
from .permissions import IsStaffMember, IsSuperuserMember
from .serializers import (
    AgendaKelolaSerializer,
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaPublicSerializer,
    GroupKelolaSerializer,
    LayananSerializer,
    LayananKelolaSerializer,
    PermissionKelolaSerializer,
    PengurusSerializer,
    PengurusKelolaSerializer,
    PesanMasukCreateSerializer,
    PesanMasukKelolaSerializer,
    ProfilSerializer,
    ProfilKelolaSerializer,
    TautanTerkaitSerializer,
    TautanTerkaitKelolaSerializer,
    UserKelolaSerializer,
)
from .throttles import PesanRateThrottle

User = get_user_model()


class ProfilAPIView(APIView):
    """Mengembalikan satu objek profil organisasi PRM Sribit."""

    permission_classes = [AllowAny]

    @extend_schema(responses={200: ProfilSerializer})
    def get(self, request):
        profil = Profil.objects.first()
        if profil is None:
            return Response(
                {"detail": "Data profil organisasi belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar pengurus PRM Sribit diurutkan berdasarkan field urutan."""

    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar dan detail layanan/program PRM Sribit berdasarkan slug."""

    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class BeritaPublicViewSet(viewsets.ReadOnlyModelViewSet):
    """Berita yang sudah terbit (6 per halaman, mendukung ?search=)."""

    serializer_class = BeritaPublicSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        return Berita.objects.terbit()


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    """Agenda PRM Sribit dengan filter ?waktu=akan-datang atau ?waktu=selesai."""

    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="waktu",
                description="Filter waktu: 'akan-datang' (urut terdekat) atau 'selesai' (urut terbaru).",
                required=False,
                type=str,
                enum=["akan-datang", "selesai"],
            )
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        queryset = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()

        if waktu == "akan-datang":
            return queryset.filter(waktu_mulai__gte=sekarang).order_by("waktu_mulai", "id")
        if waktu == "selesai":
            return queryset.filter(waktu_mulai__lt=sekarang).order_by("-waktu_mulai", "-id")
        return queryset.order_by("waktu_mulai", "id")


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    """Daftar tautan resmi organisasi induk terkait."""

    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [AllowAny]


class PesanCreateViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """Endpoint publik POST /api/pesan/ dengan pembatasan rate limiting."""

    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukCreateSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanRateThrottle]


class MeResponseSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    username = serializers.CharField()
    email = serializers.EmailField(allow_blank=True)
    full_name = serializers.CharField()
    is_staff = serializers.BooleanField()
    is_superuser = serializers.BooleanField()


class MeAPIView(APIView):
    """Informasi singkat akun staf yang sedang login (memverifikasi token JWT)."""

    permission_classes = [IsStaffMember]

    @extend_schema(responses={200: MeResponseSerializer})
    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "full_name": user.get_full_name() or user.username,
                "is_staff": user.is_staff,
                "is_superuser": user.is_superuser,
            }
        )


class ProfilKelolaAPIView(GenericAPIView):
    """Create or update the single organization profile for staff."""

    permission_classes = [IsStaffMember]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    serializer_class = ProfilKelolaSerializer

    def get(self, request):
        profil = Profil.objects.first()
        if profil is None:
            return Response(
                {"detail": "Data profil organisasi belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = self.get_serializer(profil)
        return Response(serializer.data)

    def post(self, request):
        if Profil.objects.exists():
            return Response(
                {"detail": "Profil organisasi sudah tersedia. Gunakan PATCH untuk mengubahnya."},
                status=status.HTTP_409_CONFLICT,
            )
        return self._save(request)

    def put(self, request):
        return self._save(request)

    def patch(self, request):
        return self._save(request, partial=True)

    def _save(self, request, partial=False):
        profil = Profil.objects.first()
        if partial and profil is None:
            return Response(
                {"detail": "Data profil organisasi belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        created = profil is None
        serializer = self.get_serializer(
            profil,
            data=request.data,
            partial=partial,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        response_status = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(serializer.data, status=response_status)


class BeritaKelolaViewSet(viewsets.ModelViewSet):
    """CRUD lengkap berita (termasuk draf) khusus staf."""

    queryset = Berita.objects.all().order_by("-tanggal_terbit", "-id")
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsStaffMember]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi", "ringkasan"]


class StaffModelViewSet(viewsets.ModelViewSet):
    """Base CRUD endpoints for staff-managed website content."""

    permission_classes = [IsStaffMember]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class AgendaKelolaViewSet(StaffModelViewSet):
    queryset = Agenda.objects.all()
    serializer_class = AgendaKelolaSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["nama_kegiatan", "tempat", "keterangan"]


class PengurusKelolaViewSet(StaffModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusKelolaSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["nama", "jabatan", "bidang", "periode"]


class LayananKelolaViewSet(StaffModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananKelolaSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["nama", "ringkasan", "deskripsi"]


class TautanTerkaitKelolaViewSet(StaffModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitKelolaSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["nama", "url"]


class UserKelolaViewSet(viewsets.ModelViewSet):
    queryset = User.objects.prefetch_related("groups").order_by("username")
    serializer_class = UserKelolaSerializer
    permission_classes = [IsSuperuserMember]
    filter_backends = [filters.SearchFilter]
    search_fields = ["username", "email", "first_name", "last_name"]

    def perform_destroy(self, instance):
        if instance.pk == self.request.user.pk:
            raise ValidationError("Akun yang sedang digunakan tidak dapat dihapus.")
        if instance.is_superuser and instance.is_active:
            has_other_superuser = User.objects.filter(
                is_active=True,
                is_superuser=True,
            ).exclude(pk=instance.pk).exists()
            if not has_other_superuser:
                raise ValidationError("Superuser aktif terakhir tidak dapat dihapus.")
        instance.delete()


class GroupKelolaViewSet(viewsets.ModelViewSet):
    queryset = Group.objects.prefetch_related("permissions").order_by("name")
    serializer_class = GroupKelolaSerializer
    permission_classes = [IsSuperuserMember]
    filter_backends = [filters.SearchFilter]
    search_fields = ["name"]


class PermissionKelolaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Permission.objects.select_related("content_type").order_by(
        "content_type__app_label",
        "content_type__model",
        "codename",
    )
    serializer_class = PermissionKelolaSerializer
    permission_classes = [IsSuperuserMember]


class PesanKelolaViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    """Endpoint staf untuk melihat, menandai sudah dibaca, dan menghapus pesan masuk.

    Pesan tidak dapat dibuat atau diubah isinya melalui endpoint ini.
    """

    queryset = PesanMasuk.objects.all().order_by("-waktu_kirim", "-id")
    serializer_class = PesanMasukKelolaSerializer
    permission_classes = [IsStaffMember]

    @action(detail=True, methods=["post", "patch"], url_path="tandai-dibaca")
    def tandai_dibaca(self, request, pk=None):
        pesan = self.get_object()
        pesan.sudah_dibaca = True
        pesan.save(update_fields=["sudah_dibaca"])
        serializer = self.get_serializer(pesan)
        return Response(serializer.data)
