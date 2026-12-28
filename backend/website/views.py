"""Views dan ViewSets DRF untuk Website PRM Sribit."""

from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, mixins, serializers, status, viewsets
from rest_framework.decorators import action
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
from .permissions import IsStaffMember
from .serializers import (
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaPublicSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukCreateSerializer,
    PesanMasukKelolaSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)
from .throttles import PesanRateThrottle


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
            }
        )


class BeritaKelolaViewSet(viewsets.ModelViewSet):
    """CRUD lengkap berita (termasuk draf) khusus staf."""

    queryset = Berita.objects.all().order_by("-tanggal_terbit", "-id")
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsStaffMember]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi", "ringkasan"]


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
