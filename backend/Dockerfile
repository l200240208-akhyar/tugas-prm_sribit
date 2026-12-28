FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/app/.venv \
    PATH="/app/.venv/bin:$PATH" \
    PORT=8000

WORKDIR /app

# Instal uv dari image resmi
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

# Instal dependensi dari uv.lock terlebih dahulu (memanfaatkan cache layer Docker)
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

# Salin kode aplikasi
COPY . .

# Pastikan direktori media & staticfiles ada serta jalankan collectstatic saat build
RUN mkdir -p /app/media /app/staticfiles \
    && SECRET_KEY=build-time-only-placeholder DEBUG=False python manage.py collectstatic --noinput

# Buat user non-root dan berikan kepemilikan direktori kerja
RUN groupadd --system appgroup \
    && useradd --system --gid appgroup --create-home appuser \
    && chown -R appuser:appgroup /app

USER appuser

EXPOSE 8000

CMD ["sh", "-c", "python manage.py migrate --noinput && gunicorn config.wsgi:application --bind 0.0.0.0:${PORT:-8000} --workers 2 --timeout 120"]
