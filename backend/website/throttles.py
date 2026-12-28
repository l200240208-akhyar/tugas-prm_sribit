"""Throttle rate limiting untuk formulir kontak publik."""

from rest_framework.throttling import AnonRateThrottle


class PesanRateThrottle(AnonRateThrottle):
    """Membatasi pengiriman pesan publik maksimal 5 pesan/jam per IP."""

    scope = "pesan"
