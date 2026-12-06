#!/usr/bin/env bash
# VM'da /opt/woody/deploy.sh (egasi root, faqat root yoza oladi).
# GitHub Actions uni deploy foydalanuvchisi sifatida chaqiradi:
#   echo "$GHCR_TOKEN" | ssh deploy@VM sudo /opt/woody/deploy.sh <commit-sha> <github-actor>
# sudoers deploy'ga FAQAT shu skriptni ruxsat beradi; argumentlar quyida qat'iy tekshiriladi.
set -euo pipefail

NEW_TAG="${1:-}"
GHCR_USER="${2:-}"

# 1) Argumentlarni tekshirish (injection'ga qarshi)
if [[ ! "$NEW_TAG" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Xato: tag 40 belgili commit SHA bo'lishi kerak" >&2
  exit 2
fi
if [[ ! "$GHCR_USER" =~ ^[A-Za-z0-9-]{1,39}$ ]]; then
  echo "Xato: GitHub foydalanuvchi nomi noto'g'ri" >&2
  exit 2
fi

cd /opt/woody
PREV_TAG="$(cat .current_tag 2>/dev/null || echo latest)"

health() {
  for _ in $(seq 1 20); do
    if curl -fsS http://127.0.0.1:3005/health >/dev/null 2>&1; then
      return 0
    fi
    sleep 3
  done
  return 1
}

# 2) GHCR'ga vaqtinchalik login: token stdin'dan keladi (process ro'yxatida ko'rinmaydi),
#    deploy tugashi bilan logout. Serverda doimiy token saqlanmaydi.
docker login ghcr.io -u "$GHCR_USER" --password-stdin >/dev/null
trap 'docker logout ghcr.io >/dev/null 2>&1 || true' EXIT

echo "Deploy: ${PREV_TAG} -> ${NEW_TAG}"
IMAGE_TAG="$NEW_TAG" docker compose pull app
IMAGE_TAG="$NEW_TAG" docker compose up -d app

# 3) Health check; muvaffaqiyatsiz bo'lsa oldingi image'ga rollback
if health; then
  echo "$NEW_TAG" > .current_tag
  docker image prune -af --filter "until=168h" >/dev/null 2>&1 || true
  echo "OK: ${NEW_TAG} ishlayapti"
else
  echo "Health check muvaffaqiyatsiz — rollback: ${PREV_TAG}" >&2
  docker compose logs --tail=50 app >&2 || true
  IMAGE_TAG="$PREV_TAG" docker compose up -d app
  if health; then
    echo "Rollback OK: ${PREV_TAG}" >&2
  else
    echo "DIQQAT: rollback ham ishlamadi" >&2
  fi
  exit 1
fi
