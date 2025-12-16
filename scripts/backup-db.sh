#!/bin/bash

# 데이터베이스 백업 스크립트
# 사용법: ./scripts/backup-db.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

# 환경 변수 로드
if [ -f "$PROJECT_DIR/.env.production" ]; then
    export $(cat "$PROJECT_DIR/.env.production" | grep -v '^#' | xargs)
fi

BACKUP_DIR="${BACKUP_DIR:-/backup/database}"
DATE=$(date +%Y%m%d_%H%M%S)
FILENAME="hiot_realty_${DATE}.dump"

# 백업 디렉토리 생성
mkdir -p "$BACKUP_DIR"

echo "📦 데이터베이스 백업 시작..."
echo ""

# 백업 실행
pg_dump -U "${DATABASE_USERNAME:-postgres}" \
        -h "${DATABASE_HOST:-localhost}" \
        -d "${DATABASE_NAME:-hiot_realty}" \
        -F c \
        -f "${BACKUP_DIR}/${FILENAME}"

echo "✅ 백업 완료: ${BACKUP_DIR}/${FILENAME}"
echo ""

# 7일 이상 된 백업 삭제
echo "🧹 오래된 백업 파일 정리 중..."
find "$BACKUP_DIR" -name "*.dump" -mtime +7 -delete
echo "✅ 정리 완료"
echo ""

# 백업 파일 크기 확인
if [ -f "${BACKUP_DIR}/${FILENAME}" ]; then
    SIZE=$(du -h "${BACKUP_DIR}/${FILENAME}" | cut -f1)
    echo "📊 백업 파일 크기: $SIZE"
fi



