# 부동산 디지털 매물 디스플레이 시스템

부동산 중개소 외부 모니터에 실시간으로 매물 정보를 표시하는 디지털 전단지 시스템입니다.

## 주요 기능

### 디스플레이 화면 (Display View)
- 동적 그리드 레이아웃 (1개 ~ N×M개 매물 표시)
- 이미지 및 동영상 자동 재생
- 실시간 매물 업데이트 (WebSocket)
- QR 코드 표시
- 전체화면 모드 지원
- 라이트/다크 테마

### 관리자 패널 (Admin Panel)
- 매물 CRUD (생성/읽기/수정/삭제)
- 이미지/동영상 업로드
- 드래그앤드롭 매물 순서 정렬
- 디스플레이 설정 (그리드, 테마, 색상 등)
- 통계 대시보드
- 계정별 독립적인 화면 구성

## 기술 스택

### Backend
- **Framework**: NestJS 10
- **Language**: TypeScript
- **Database**: PostgreSQL 15
- **ORM**: TypeORM
- **Authentication**: JWT + Passport
- **WebSocket**: Socket.io
- **File Upload**: Multer + Sharp

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **UI Components**: shadcn/ui
- **Real-time**: Socket.io-client

### DevOps
- **Container**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **Database**: PostgreSQL

## 프로젝트 구조

```
hiot-realty/
├── backend/                 # NestJS 백엔드
│   ├── src/
│   │   ├── modules/        # 기능별 모듈
│   │   ├── database/       # 엔티티, 마이그레이션
│   │   ├── config/         # 설정 파일
│   │   └── common/         # 공통 유틸리티
│   └── uploads/            # 업로드된 파일
├── frontend/               # Next.js 프론트엔드
│   ├── src/
│   │   ├── app/           # App Router 페이지
│   │   ├── components/    # 재사용 컴포넌트
│   │   ├── lib/           # 유틸리티
│   │   ├── hooks/         # 커스텀 훅
│   │   └── store/         # 상태 관리
│   └── public/            # 정적 파일
├── docker/                # Docker 설정
├── docs/                  # 문서
├── docker-compose.yml
└── README.md
```

## 시작하기

### 필수 요구사항

- Node.js 18+
- PostgreSQL 15+
- Docker & Docker Compose (선택사항)

### 1. Docker Compose로 실행 (권장)

```bash
# 저장소 클론
git clone <repository-url>
cd hiot-realty

# Docker Compose로 전체 스택 실행
docker-compose up -d

# 로그 확인
docker-compose logs -f

# 중지
docker-compose down
```

서비스 접근:
- Frontend: http://localhost:3002
- Backend API: http://localhost:3000/api
- API 문서: http://localhost:3000/api-docs
- PostgreSQL: localhost:5432

### 2. 로컬 개발 환경 설정

#### 2.1 데이터베이스 설정

```bash
# PostgreSQL 설치 및 실행
# 데이터베이스 생성
createdb hiot_realty
```

#### 2.2 백엔드 설정

```bash
cd backend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일을 열어 데이터베이스 정보 입력

# 데이터베이스 마이그레이션
npm run migration:run

# 시드 데이터 삽입 (선택사항)
npm run seed

# 개발 서버 실행
npm run start:dev
```

백엔드 서버가 http://localhost:3000에서 실행됩니다.

#### 2.3 프론트엔드 설정

```bash
cd frontend

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.local.example .env.local
# .env.local 파일을 열어 API URL 설정

# 개발 서버 실행
npm run dev
```

프론트엔드 서버가 http://localhost:3001에서 실행됩니다.

## 사용 방법

### 1. 관리자 로그인

1. http://localhost:3001/login 접속
2. 기본 계정으로 로그인:
   - 이메일: admin@realty.com
   - 비밀번호: password123

### 2. 매물 등록

1. 관리자 패널 → 매물 관리 → 새 매물 등록
2. 필수 정보 입력:
   - 제목, 매물 종류, 거래 형태
   - 가격 정보 (매매가/보증금/월세)
   - 면적, 층수, 주소
3. 이미지 또는 동영상 업로드
4. 옵션 선택 (주차, 풀옵션 등)
5. 저장

### 3. 디스플레이 설정

1. 관리자 패널 → 디스플레이 설정
2. 그리드 레이아웃 설정 (가로 x 세로)
3. 테마 선택 (라이트/다크)
4. 색상 커스터마이징
5. 옵션 설정 (QR 코드, 동영상 우선 등)
6. 저장

### 4. 매물 순서 관리

1. 관리자 패널 → 디스플레이 순서
2. 드래그앤드롭으로 매물 순서 조정
3. 가시성 토글 (표시/숨김)
4. 저장

### 5. 공개 디스플레이 화면

1. http://localhost:3001/display/[계정ID] 접속
2. 전체화면 모드로 전환 (F11)
3. TV/모니터에 연결하여 사용

## API 문서

Swagger API 문서는 다음 주소에서 확인할 수 있습니다:

http://localhost:3000/api-docs

주요 엔드포인트:

### 인증
- `POST /api/auth/login` - 로그인
- `POST /api/auth/refresh` - 토큰 갱신
- `POST /api/auth/logout` - 로그아웃
- `GET /api/auth/me` - 내 정보 조회

### 매물
- `GET /api/listings` - 매물 목록 조회
- `GET /api/listings/:id` - 매물 상세 조회
- `POST /api/listings` - 매물 생성
- `PUT /api/listings/:id` - 매물 수정
- `DELETE /api/listings/:id` - 매물 삭제

### 디스플레이
- `GET /api/display/settings` - 디스플레이 설정 조회
- `PUT /api/display/settings` - 디스플레이 설정 수정
- `GET /api/display/listings` - 디스플레이 매물 목록
- `PUT /api/display/listings/reorder` - 매물 순서 변경

### 공개 API
- `GET /api/public/display/:tenantId` - 계정별 디스플레이 데이터


## 환경 변수

### Backend (.env)

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=hiot_realty

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# Application
NODE_ENV=development
PORT=3000
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_WS_URL=http://localhost:3001
```

## 개발

### 백엔드 테스트

```bash
cd backend

# 유닛 테스트
npm run test

# E2E 테스트
npm run test:e2e

# 테스트 커버리지
npm run test:cov
```

### 코드 포맷팅

```bash
# 백엔드
cd backend
npm run format
npm run lint

# 프론트엔드
cd frontend
npm run format
npm run lint
```

### 데이터베이스 마이그레이션

```bash
cd backend

# 새 마이그레이션 생성
npm run migration:generate -- src/database/migrations/MigrationName

# 마이그레이션 실행
npm run migration:run

# 마이그레이션 되돌리기
npm run migration:revert
```

## 프로덕션 배포

### Docker 배포

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

### EC2 서버 배포

```bash
cd /home/docker_app/hiot-realty
./scripts/ec2-deploy-to-docker-app.sh
```

## 성능 최적화

### 이미지 최적화
- Sharp를 사용한 자동 리사이징
- WebP 변환 지원
- 썸네일 자동 생성

### 동영상 최적화
- Web-optimized 포맷 (MP4/WebM)
- 자동 압축
- 프리로딩

### 캐싱
- Next.js 이미지 최적화
- API 응답 캐싱 (Redis - 선택사항)
- CDN 연동 (선택사항)

## 보안

### 인증 및 인가
- JWT 기반 토큰 인증
- Refresh Token 순환
- RBAC (역할 기반 접근 제어)

### 데이터 보호
- bcrypt 비밀번호 해싱
- SQL Injection 방지 (TypeORM)
- XSS 방지 (입력값 sanitization)
- CORS 설정

### 파일 업로드
- 파일 타입 검증
- 파일 크기 제한
- 안전한 파일명 생성 (UUID)

## 모니터링

### 로그
- Winston 로그 시스템
- 일별 로그 로테이션
- 에러 트래킹

### 메트릭
- API 응답 시간
- WebSocket 연결 수
- 데이터베이스 쿼리 성능

## 라이선스

MIT License

## 지원

문제가 발생하거나 기능 요청이 있으시면 Issue를 등록해주세요.

## 향후 개발 계획

### 단기 (1-3개월)
- [ ] 모바일 앱 (React Native)
- [ ] 다국어 지원 (i18n)
- [ ] 통계 대시보드 개선
- [ ] 이메일 알림

### 중기 (3-6개월)
- [ ] AI 기반 매물 추천
- [ ] 360° 가상 투어
- [ ] 지도 통합 (Kakao Map API)
- [ ] 매물 비교 기능

### 장기 (6-12개월)
- [ ] Multi-tenancy SaaS 전환
- [ ] 결제 시스템 (구독 모델)
- [ ] 프랜차이즈 관리 기능
- [ ] Open API 제공

---

**프로젝트 버전**: 1.0.0
**최종 수정일**: 2025-12-10
**개발자**: Senior Fullstack Developer
**문의**: contact@example.com
