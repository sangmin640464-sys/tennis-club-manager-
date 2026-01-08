# 프로젝트 상태

## 최종 저장 일자
2025년 1월 7일

## 최근 업데이트
- 회원명부 납입 시 회비 관리 자동 인식 기능 추가
- 회비 거래내역 수정 기능 추가

## 완료된 작업

### 1. 외부 서버 연결 제거
- ✅ Replit 통합 제거
- ✅ PostgreSQL 제거 → JSON 파일 저장소로 전환
- ✅ OpenAI API 연결 제거 (선택사항으로 유지)

### 2. 로컬 파일 기반 저장소
- ✅ JSON 파일 기반 데이터베이스 구현
- ✅ 저장 위치: `data/database.json`
- ✅ 외부 데이터베이스 설치 불필요

### 3. 서버 설정
- ✅ 포트: 3001 (기본값)
- ✅ 자동 새로고침(HMR) 활성화
- ✅ 브라우저 자동 열기 기능

### 4. 개발 환경
- ✅ Windows 환경 최적화
- ✅ Cursor IDE 호환
- ✅ 자동 새로고침 지원

## 프로젝트 구조

```
Tennis-Club-Manager/
├── client/          # React 프론트엔드
├── server/          # Express 백엔드
├── shared/          # 공유 스키마
├── data/            # 데이터 저장소 (database.json)
├── package.json     # 의존성 관리
└── README.md        # 프로젝트 문서
```

## 실행 방법

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 브라우저에서 http://localhost:3001 접속
```

## 데이터 저장

- 모든 데이터는 `data/database.json`에 저장됩니다
- 백업 시 `data/database.json` 파일을 복사하세요
- GitHub에 업로드할 때는 `.gitignore`에 의해 제외됩니다

## 주요 기능

- 회원 관리
  - 회원 추가/수정/삭제
  - 납입 시 회비 자동 생성
- 회비 관리
  - 수입/지출 등록
  - 거래내역 수정/삭제
  - 회원명부에서 자동 인식
- 코트 예약
- 단체전 관리
- 월례회 관리
- 설정 및 백업
