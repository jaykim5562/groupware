# 📋 Groupware — 기업용 그룹웨어 솔루션

> **Next.js 15 + NestJS 기반** 올인원 그룹웨어 시스템  
> 전자결재 · 게시판 · 근태관리 · 조직도 · 관리자 대시보드

<br/>

## ✨ 주요 기능

| 기능 | 설명 |
|------|------|
| 🔐 **인증 / 인가** | JWT 기반 로그인, 역할 기반 접근 제어 (SUPER_ADMIN / ADMIN / USER) |
| 📝 **전자결재** | 양식 관리, 기안 작성, 다단계 결재라인, 승인/반려 워크플로우 |
| 📄 **게시판** | 공지사항 · 부서별 · 일반 게시판, TipTap 리치텍스트 에디터 |
| 🏢 **조직 관리** | 부서 트리 구조, 사용자 관리, 직급/역할 편집 |
| ⏰ **근태 관리** | 출근/퇴근 체크, 일별 근태 기록, 상태 추적 (정상/지각/조퇴/결근) |
| 📊 **관리자 대시보드** | 실시간 현황 통계, 주간 로그인 차트, 감사 로그 |
| 🔍 **감사 로그** | 시스템 전체 사용자 활동 추적 및 조회 |

<br/>

## 🛠 기술 스택

### Frontend
- **Next.js 15** — App Router, Server Components
- **TypeScript** — 타입 안정성
- **Tailwind CSS** — 유틸리티 기반 스타일링
- **Zustand** — 클라이언트 상태 관리
- **TanStack Query** — 서버 상태 관리 & 캐싱
- **TipTap** — 리치텍스트 에디터 (글자 크기/색상/들여쓰기/특수문자 등)
- **Recharts** — 차트 시각화

### Backend
- **NestJS** — 모듈형 백엔드 아키텍처
- **Prisma ORM** — 타입 안전 DB 접근
- **Passport + JWT** — 인증 체계
- **PostgreSQL 15** — 관계형 데이터베이스

### 인프라
- **Turborepo** — 모노레포 빌드 최적화
- **Docker Compose** — PostgreSQL + pgAdmin 개발 환경

<br/>

## 📁 프로젝트 구조

```
groupware/
├── apps/
│   ├── web/                 # Next.js 15 프론트엔드
│   │   ├── app/             #   App Router (라우팅)
│   │   ├── components/      #   공유 UI 컴포넌트
│   │   ├── src/features/    #   도메인별 기능 모듈
│   │   ├── store/           #   Zustand 상태 관리
│   │   ├── hooks/           #   커스텀 훅
│   │   └── lib/             #   유틸리티, API 클라이언트
│   │
│   └── api/                 # NestJS 백엔드
│       ├── src/modules/     #   도메인별 모듈
│       │   ├── auth/        #     JWT 인증
│       │   ├── users/       #     사용자 관리
│       │   ├── departments/ #     부서 관리
│       │   ├── boards/      #     게시판
│       │   ├── posts/       #     게시물
│       │   ├── approvals/   #     전자결재
│       │   ├── admin/       #     관리자 API
│       │   └── audit/       #     감사 로그
│       └── prisma/          #   DB 스키마 & 마이그레이션
│
├── docker-compose.yml       # PostgreSQL + pgAdmin
├── turbo.json               # Turborepo 설정
└── package.json             # 워크스페이스 루트
```

<br/>

## 🚀 시작하기

### 사전 요구사항

- **Node.js** 18+
- **npm** 10+
- **Docker & Docker Compose** (데이터베이스용)

### 1. 저장소 클론

```bash
git clone https://github.com/jaykim5562/groupware.git
cd groupware
```

### 2. 인프라 실행 (PostgreSQL)

```bash
docker-compose up -d
```

| 서비스 | URL | 계정 |
|--------|-----|------|
| PostgreSQL | `localhost:5432` | `jules` / `password` |
| pgAdmin | `http://localhost:5050` | `admin@admin.com` / `admin` |

### 3. 의존성 설치

```bash
npm install
```

### 4. 데이터베이스 설정

```bash
cd apps/api
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```

> 시드 데이터로 관리자 계정이 생성됩니다:  
> 📧 `admin@groupware.com` / 🔑 `admin1234`

### 5. 개발 서버 실행

```bash
# 루트 디렉토리에서
npm run dev
```

| 서비스 | URL |
|--------|-----|
| 프론트엔드 (Next.js) | `http://localhost:3000` |
| 백엔드 API (NestJS) | `http://localhost:4000` |

<br/>

## 📊 DB 스키마

```
User ──┬── Post
       ├── ApprovalDoc ── ApprovalLine
       ├── Attendance
       ├── AuditLog
       └── ApprovalTemplate

Department (Tree Structure)
Board ── Post
```

### 주요 Enum

| Enum | 값 |
|------|----|
| `Role` | `SUPER_ADMIN`, `ADMIN`, `USER` |
| `ApprovalStatus` | `DRAFT`, `PENDING`, `APPROVED`, `REJECTED` |
| `BoardType` | `NOTICE`, `DEPARTMENT`, `GENERAL` |
| `AttendanceStatus` | `NORMAL`, `LATE`, `EARLY_LEAVE`, `ABSENT` |

<br/>

## 📜 API 엔드포인트

| 메서드 | 경로 | 설명 |
|--------|------|------|
| `POST` | `/api/auth/login` | 로그인 |
| `GET` | `/api/users` | 사용자 목록 |
| `GET/POST` | `/api/boards` | 게시판 CRUD |
| `GET/POST` | `/api/posts` | 게시물 CRUD |
| `POST` | `/api/approvals` | 결재 기안 |
| `PATCH` | `/api/approvals/:id/approve` | 결재 승인 |
| `POST` | `/api/attendance/clock-in` | 출근 체크 |
| `POST` | `/api/attendance/clock-out` | 퇴근 체크 |
| `GET` | `/api/admin/stats` | 관리자 통계 |
| `GET` | `/api/admin/logs` | 감사 로그 |

<br/>

## 📝 스크립트

```bash
npm run dev       # 개발 서버 실행 (API + Web 동시)
npm run build     # 프로덕션 빌드
npm run lint      # 린트 검사
```

<br/>

## 📄 라이선스

Private — All rights reserved.
