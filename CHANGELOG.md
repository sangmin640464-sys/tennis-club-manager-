# 변경 이력 (Changelog)

## [최신] - 2025-01-XX

### 최근 업데이트

#### 🔒 클럽 일정 관리자 모드 제한
- 일정 추가/수정/삭제 기능을 관리자 모드로 제한
- 일반 사용자는 일정 조회만 가능
- 관리자만 일정 추가 버튼 및 수정/삭제 버튼 표시

#### 👁️ 상세 정보 보기 기능 추가
- **회원 명부**: 회원 이름 클릭 시 상세 정보 다이얼로그 표시
- **회비 관리**: 거래내역 항목 클릭 시 전체 정보 다이얼로그 표시
- **클럽 일정**: 다가오는 일정 제목 클릭 시 전체 내용 다이얼로그 표시
- 모든 상세 정보 다이얼로그에서 관리자 모드 시 바로 수정 가능

#### 📤 회원 파일 일괄 추가
- 관리자 모드에 회원 파일 일괄 추가 기능 추가
- JSON 파일 형식 지원 (백업 파일 또는 직접 배열)
- 파일 크기 제한: 50MB
- 추가 결과 상세 리포트 제공

#### 📊 백업/복구 용량 증가
- 기존: 50MB → 변경: 100MB
- 대용량 데이터 백업/복구 지원

## [이전] - 2025-01-XX

### 주요 변경사항

#### 🔥 Firebase Realtime Database 마이그레이션
- 로컬 JSON 파일 저장 방식에서 Firebase Realtime Database로 완전 전환
- Firebase Admin SDK를 사용한 서버 측 데이터 관리
- Firebase Functions를 통한 서버 API 배포

#### ✨ 핵심 기능 구현 (6개)
1. **회원관리** (`/members`)
   - 회원 목록 조회, 추가, 수정, 삭제
   - 회원 상태 및 납입금 관리
   - 회원 추가 시 자동 회비 기록 생성

2. **예산관리** (`/payments`)
   - 수입/지출 관리
   - 회비 거래내역 조회 및 수정
   - 회원 납입 상태 변경 시 자동 기록

3. **일정관리** (`/courts`)
   - 클럽 일정 추가, 수정, 삭제
   - 캘린더 뷰로 일정 확인
   - 다가오는 일정 표시

4. **단체전관리** (`/team-match`)
   - 토너먼트 생성 및 관리
   - 참가자 등록 및 관리
   - 조 편성 관리

5. **월례회관리** (`/monthly-meeting`)
   - 월례회 생성 및 관리
   - 참석자 관리
   - 월별 회의록 관리

6. **관리자모드** (`/settings`)
   - 비밀번호 관리
   - 데이터 백업/복구 (100MB 지원)
   - 회원 파일 일괄 추가

#### 🚀 배포
- Firebase Hosting: https://lsm4861tennis.web.app
- Firebase Functions: https://asia-southeast1-lsm4861tennis.cloudfunctions.net/api
- 지역: asia-southeast1

#### 📦 새로운 기능

**회원 파일 일괄 추가**
- JSON 파일로 회원 일괄 추가 가능
- 백업 파일 형식 또는 직접 배열 형식 지원
- 파일 크기 제한: 50MB
- 추가 결과 상세 리포트 제공

**백업/복구 용량 증가**
- 기존: 50MB → 변경: 100MB
- 대용량 데이터 백업/복구 지원

#### 🔧 기술적 개선사항

**서버 측**
- Express.js body parser 용량 증가 (50MB → 100MB)
- Firebase Admin SDK 통합
- Firebase Realtime Database CRUD 작업 구현
- 에러 핸들링 개선

**클라이언트 측**
- 네비게이션 바에 관리자 모드 추가
- 회원 일괄 추가 UI 구현
- 파일 업로드 기능 개선
- 사용자 경험 개선

**Functions**
- Firebase Functions로 Express 서버 래핑
- 모든 API 엔드포인트 Functions에 구현
- 동적 import를 통한 모듈 로딩
- 메모리: 512MB, 타임아웃: 60초

#### 📝 제거된 기능
- 예약관리 (코트 예약 기능)
- 코트관리 (코트 정보 관리)

#### 🗂️ 파일 구조 변경
- `functions/lib/index.js`: Firebase Functions 진입점
- `functions/package.json`: Functions 의존성 관리
- `functions/tsconfig.json`: Functions TypeScript 설정
- `firebase.json`: Firebase 배포 설정
- `.firebaserc`: Firebase 프로젝트 설정
- `script/upload-to-firebase.ts`: 데이터 업로드 스크립트 (추가)

#### 🔐 보안
- Firebase 서비스 계정 키 파일 Git 제외 (`.gitignore`)
- 환경 변수를 통한 인증 정보 관리

#### 📊 데이터베이스 구조
```
Firebase Realtime Database
├── users
├── members
├── payments
├── courts
├── bookings
├── clubSettings
├── clubEvents
├── tournaments
├── tournamentEntries
├── monthlyMeetings
└── meetingEntries
```

### 변경된 파일 목록

**서버**
- `server/db.ts`: Firebase Realtime Database로 완전 전환
- `server/routes.ts`: 회원 일괄 추가 API 추가
- `server/index.ts`: body parser 용량 증가

**클라이언트**
- `client/src/pages/settings.tsx`: 회원 일괄 추가 UI 추가
- `client/src/components/bottom-nav.tsx`: 관리자 모드 네비게이션 추가
- `client/src/pages/home.tsx`: 예산 관리 명칭 변경

**Functions**
- `functions/lib/index.js`: 모든 API 엔드포인트 구현
- `functions/package.json`: 의존성 추가
- `functions/tsconfig.json`: TypeScript 설정

**설정 파일**
- `firebase.json`: Hosting 및 Functions 설정
- `.firebaserc`: 프로젝트 설정
- `package.json`: 배포 스크립트 추가

### 다음 단계
- [ ] 회원 데이터 일괄 업로드 스크립트 실행
- [ ] 프로덕션 환경 테스트
- [ ] 성능 모니터링
- [ ] 사용자 피드백 수집
