# 🚀 Firebase 배포 가이드

## 📋 사전 준비

### 1. Firebase CLI 설치
```bash
npm install -g firebase-tools
```

### 2. Firebase 로그인
```bash
firebase login
```

### 3. 프로젝트 확인
`.firebaserc` 파일에 프로젝트 ID가 올바르게 설정되어 있는지 확인:
```json
{
  "projects": {
    "default": "lsm4861tennis"
  }
}
```

## 🔧 배포 단계

### 전체 배포 (Functions + Hosting)

```bash
npm run firebase:deploy
```

이 명령어는:
1. 클라이언트 빌드 (`npm run build`)
2. Firebase Functions 빌드
3. Functions 배포
4. Hosting 배포

### 개별 배포

#### Hosting만 배포
```bash
npm run firebase:deploy:hosting
```

#### Functions만 배포
```bash
npm run firebase:deploy:functions
```

## 📁 배포 구조

```
Firebase 배포:
├── Functions (서버)
│   └── /api/** → Express 서버 (Firebase Functions)
└── Hosting (클라이언트)
    └── /** → React 앱 (정적 파일)
```

## 🔍 배포 후 확인

### 1. 배포된 URL 확인
```bash
firebase hosting:channel:list
```

### 2. Functions 로그 확인
```bash
firebase functions:log
```

### 3. Firebase Console에서 확인
- [Firebase Console](https://console.firebase.google.com/project/lsm4861tennis)
- Hosting 탭: 배포된 사이트 URL 확인
- Functions 탭: 배포된 함수 확인

## 🌐 접속 URL

배포 완료 후:
- **웹사이트**: `https://lsm4861tennis.web.app` 또는 `https://lsm4861tennis.firebaseapp.com`
- **API**: `https://asia-southeast1-lsm4861tennis.cloudfunctions.net/api`

## ⚙️ 환경 변수 설정

Firebase Functions에서 환경 변수를 설정하려면:

```bash
# 환경 변수 설정
firebase functions:config:set \
  firebase.database_url="https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app"

# 환경 변수 확인
firebase functions:config:get
```

또는 Firebase Console에서:
1. Functions > 함수 선택 > 구성 탭
2. 환경 변수 추가

## 🔄 업데이트 배포

코드를 수정한 후 다시 배포:

```bash
npm run firebase:deploy
```

## 🐛 문제 해결

### 오류: "Functions directory does not exist"
```bash
cd functions
npm install
cd ..
```

### 오류: "Build failed"
```bash
# Functions 빌드 확인
cd functions
npm run build
cd ..
```

### 오류: "Permission denied"
```bash
# Firebase 로그인 확인
firebase login
firebase projects:list
```

### Functions 타임아웃
`functions/index.ts`에서 타임아웃 설정 확인:
```typescript
export const api = functions
  .region("asia-southeast1")
  .runWith({
    timeoutSeconds: 60,  // 필요시 증가
    memory: "512MB",    // 필요시 증가
  })
  .https.onRequest(app);
```

## 📊 비용

Firebase 무료 플랜 (Spark Plan) 제한:
- **Functions**: 월 200만 호출
- **Hosting**: 월 10GB 전송
- **Realtime Database**: 1GB 저장, 10GB/월 전송

대부분의 소규모 프로젝트는 무료 플랜으로 충분합니다.

## 🔒 보안

1. **환경 변수**: 민감한 정보는 환경 변수로 관리
2. **보안 규칙**: Realtime Database 보안 규칙 설정 필수
3. **CORS**: 필요시 Functions에서 CORS 설정

## 📚 추가 자료

- [Firebase Functions 문서](https://firebase.google.com/docs/functions)
- [Firebase Hosting 문서](https://firebase.google.com/docs/hosting)
- [Firebase 배포 가이드](https://firebase.google.com/docs/hosting/quickstart)
