# 반영해야 할 파일 목록

## 1. Tenant 엔티티 수정 (필수)
- `backend/src/database/entities/tenant.entity.ts`
  - `email` 필드 제거

## 2. Auth 서비스 수정 (필수)
- `backend/src/modules/auth/auth.service.ts`
  - 모든 `findOne`/`find` → `createQueryBuilder`로 변경
  - `Tenant` 생성 시 `email` 필드 제거

## 3. Public 서비스 수정 (필수)
- `backend/src/modules/public/public.service.ts`
  - `getDisplayData`: `findOne` → `createQueryBuilder`
  - `leftJoinAndSelect` → `leftJoin` + `addSelect`

## 4. Listings 서비스 수정 (필수)
- `backend/src/modules/listings/listings.service.ts`
  - `findOne`: 명시적으로 필드 선택
  - `findAll`: 명시적으로 필드 선택

## 5. Seed 파일 수정 (선택)
- `backend/src/database/seeds/seed.ts`
  - `Tenant` 생성 시 `email` 필드 제거

## 6. Docker 설정 파일 (이미 반영됨)
- `docker-compose.yml` - 포트 변경 (36800, 36801)
- `docker/Dockerfile.backend` - EXPOSE 포트 변경
- `docker/Dockerfile.frontend` - EXPOSE 포트 변경

## 7. Nginx 설정 파일 (이미 반영됨)
- `zipad.hiot.co.kr` - upstream 포트 변경

---

## 서버에 반영 방법

### 1. 파일 업로드
로컬에서 수정한 파일들을 서버에 업로드하세요.

### 2. 데이터베이스 마이그레이션 (필수)
서버의 데이터베이스에서 `email` 컬럼 제거:
```sql
ALTER TABLE tenants DROP COLUMN email;
```

### 3. Docker 컨테이너 재빌드 및 재시작
```bash
# 백엔드 재빌드
docker-compose build backend

# 컨테이너 재시작
docker-compose stop backend
docker-compose rm -f backend
docker-compose up -d backend
```

### 4. 로그 확인
```bash
docker-compose logs -f backend
```


