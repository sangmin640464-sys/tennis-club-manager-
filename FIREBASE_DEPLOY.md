# Firebase 배포 가이드

## 사전 준비

1. **Firebase CLI 설치**
   ```bash
   npm install -g firebase-tools
   ```

2. **Firebase 로그인**
   ```bash
   firebase login
   ```

3. **Firebase 프로젝트 생성**
   - [Firebase Console](https://console.firebase.google.com/)에서 새 프로젝트 생성
   - 프로젝트 ID 확인

## 설정

1. **Firebase 프로젝트 연결**
   ```bash
   firebase init
   ```
   - Hosting 선택
   - 기존 프로젝트 선택 또는 새 프로젝트 생성
   - Public directory: `dist/public` (이미 설정됨)
   - Single-page app: `Yes`
   - GitHub Actions: `No` (선택사항)

2. **프로젝트 ID 설정**
   `.firebaserc` 파일을 열어 프로젝트 ID를 설정하세요:
   ```json
   {
     "projects": {
       "default": "your-project-id"
     }
   }
   ```

## 배포

### 클라이언트만 배포 (Firebase Hosting)

현재 설정은 클라이언트만 Firebase Hosting에 배포합니다.
서버는 별도로 배포해야 합니다 (예: Railway, Render, Vercel 등).

```bash
# 빌드 및 배포
npm run firebase:deploy

# 또는 단계별로
npm run build
firebase deploy --only hosting
```

### 서버 배포 옵션

서버는 파일 시스템 기반 JSON 저장소를 사용하므로, 
Firebase Functions가 아닌 다른 플랫폼에 배포해야 합니다:

#### 옵션 1: Railway
- [Railway](https://railway.app/)에 프로젝트 연결
- GitHub 저장소 연결
- 자동 배포 설정

#### 옵션 2: Render
- [Render](https://render.com/)에 프로젝트 연결
- GitHub 저장소 연결
- Build Command: `npm run build`
- Start Command: `npm start`

#### 옵션 3: Vercel
- [Vercel](https://vercel.com/)에 프로젝트 연결
- GitHub 저장소 연결
- Serverless Functions로 Express 서버 배포

## 환경 변수 설정

서버 배포 시 다음 환경 변수를 설정하세요:

- `PORT`: 서버 포트 (기본값: 3001)
- `NODE_ENV`: `production`

## 클라이언트 API URL 설정

서버를 별도로 배포한 경우, 클라이언트의 API URL을 업데이트해야 합니다.

`client/src/lib/api.ts` 파일을 확인하고, 
서버 URL을 환경 변수로 설정하세요:

```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
```

Firebase Hosting 배포 시:
```bash
# .env.production 파일 생성
VITE_API_URL=https://your-server-url.com
```

## 배포 후 확인

1. Firebase Hosting URL 확인
   ```bash
   firebase hosting:channel:list
   ```

2. 배포된 사이트 접속
   - Firebase Console > Hosting에서 URL 확인
   - 또는 `https://your-project-id.web.app`

## 주의사항

⚠️ **중요**: Firebase Functions는 파일 시스템 기반 JSON 저장소를 지원하지 않습니다.
- Firebase Functions는 읽기 전용 파일 시스템만 제공
- 데이터 저장을 위해서는 Firebase Firestore 또는 Realtime Database 사용 필요
- 현재 설정은 클라이언트만 Firebase Hosting에 배포하고, 서버는 별도 플랫폼에 배포하는 방식입니다

## 문제 해결

### 배포 실패 시
```bash
# Firebase CLI 업데이트
npm install -g firebase-tools@latest

# 캐시 클리어
firebase cache:clear
```

### 빌드 오류 시
```bash
# 의존성 재설치
rm -rf node_modules package-lock.json
npm install

# 빌드 재시도
npm run build
```
