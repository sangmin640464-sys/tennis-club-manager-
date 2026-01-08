# Firebase Realtime Database 설정 가이드

## 📋 단계별 설정 방법

### 1단계: Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. "프로젝트 추가" 클릭
3. 프로젝트 이름 입력 (예: `tennis-club-manager`)
4. Google Analytics 설정 (선택사항)
5. 프로젝트 생성 완료

### 2단계: Realtime Database 생성

1. Firebase Console에서 프로젝트 선택
2. 왼쪽 메뉴에서 "Realtime Database" 클릭
3. "데이터베이스 만들기" 클릭
4. 위치 선택 (가까운 지역 선택, 예: `asia-northeast1`)
5. 보안 규칙 설정:
   - **테스트 모드로 시작** 선택 (개발 중)
   - 또는 **프로덕션 모드** 선택 후 아래 규칙 설정:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

6. 데이터베이스 URL 확인 (예: `https://your-project-id-default-rtdb.firebaseio.com`)

### 3단계: 서비스 계정 키 생성

1. Firebase Console에서 프로젝트 설정(톱니바퀴 아이콘) 클릭
2. "프로젝트 설정" 클릭
3. "서비스 계정" 탭 클릭
4. "새 비공개 키 생성" 클릭
5. JSON 파일 다운로드
6. 파일 이름을 `serviceAccountKey.json`으로 변경
7. 프로젝트 루트 폴더에 복사

### 4단계: 환경 변수 설정

#### 방법 1: 로컬 개발용 (serviceAccountKey.json 사용)

1. 다운로드한 `serviceAccountKey.json` 파일을 프로젝트 루트에 복사
2. `.env` 파일 생성 (선택사항, PORT 등 다른 설정용)

#### 방법 2: 배포용 (환경 변수 사용)

`.env` 파일 또는 배포 플랫폼의 환경 변수 설정에서:

```bash
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"your-project-id",...}'
FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com
```

**주의**: `FIREBASE_SERVICE_ACCOUNT`는 JSON 문자열 전체를 한 줄로 입력해야 합니다.

### 5단계: 의존성 설치

```bash
npm install
```

### 6단계: 실행

```bash
npm run dev
```

## 🔒 보안 규칙 설정 (프로덕션)

프로덕션 환경에서는 Firebase Console > Realtime Database > 규칙에서 다음 규칙을 설정하세요:

```json
{
  "rules": {
    "users": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "members": {
      ".read": "true",
      ".write": "auth != null"
    },
    "payments": {
      ".read": "auth != null",
      ".write": "auth != null"
    },
    "courts": {
      ".read": "true",
      ".write": "auth != null"
    },
    "bookings": {
      ".read": "true",
      ".write": "auth != null"
    },
    "$other": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

## 📁 파일 구조

```
Tennis-Club-Manager/
├── serviceAccountKey.json  (로컬 개발용, .gitignore에 포함됨)
├── .env                    (환경 변수, 선택사항)
├── .env.example            (환경 변수 예제)
└── server/
    └── db.ts               (Firebase Realtime Database 연결)
```

## ⚠️ 주의사항

1. **`serviceAccountKey.json` 파일은 절대 GitHub에 업로드하지 마세요!**
   - 이미 `.gitignore`에 추가되어 있습니다.

2. **환경 변수 사용 시**:
   - `FIREBASE_SERVICE_ACCOUNT`는 JSON 문자열 전체를 한 줄로 입력
   - 따옴표 이스케이프 처리 필요

3. **데이터베이스 URL**:
   - Firebase Console에서 확인 가능
   - 형식: `https://your-project-id-default-rtdb.firebaseio.com`

## 🐛 문제 해결

### 오류: "Firebase Admin 초기화 실패"
- `serviceAccountKey.json` 파일이 프로젝트 루트에 있는지 확인
- 파일 내용이 올바른 JSON 형식인지 확인

### 오류: "Permission denied"
- Firebase Console에서 보안 규칙 확인
- 서비스 계정 키가 올바른지 확인

### 데이터가 보이지 않음
- Firebase Console > Realtime Database에서 데이터 확인
- 데이터베이스 URL이 올바른지 확인

## 📚 추가 자료

- [Firebase Realtime Database 문서](https://firebase.google.com/docs/database)
- [Firebase Admin SDK 문서](https://firebase.google.com/docs/admin/setup)
