# 🚀 빠른 배포 가이드

## 1단계: Firebase CLI 설치 및 로그인

```bash
# Firebase CLI 설치
npm install -g firebase-tools

# Firebase 로그인
firebase login
```

## 2단계: Functions 의존성 설치

```bash
cd functions
npm install
cd ..
```

## 3단계: 프로젝트 빌드

```bash
npm install
npm run build
```

## 4단계: 배포 실행

```bash
npm run firebase:deploy
```

또는 단계별로:

```bash
# 클라이언트 빌드
npm run build

# Functions 배포
npm run firebase:deploy:functions

# Hosting 배포
npm run firebase:deploy:hosting
```

## 5단계: 배포 확인

배포 완료 후:
- **웹사이트**: https://lsm4861tennis.web.app
- **API**: https://asia-southeast1-lsm4861tennis.cloudfunctions.net/api

## ⚠️ 주의사항

1. **서비스 계정 키**: 로컬 개발용 `serviceAccountKey.json`은 필요하지만, Firebase Functions에서는 자동으로 인증됩니다.

2. **환경 변수**: 필요시 Firebase Console에서 Functions 환경 변수를 설정하세요.

3. **첫 배포**: 첫 배포는 시간이 걸릴 수 있습니다 (5-10분).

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
# 오류 메시지 확인 후 수정
```

### 오류: "Permission denied"
```bash
firebase login
firebase projects:list
```

## 📚 자세한 내용

더 자세한 내용은 `DEPLOY.md` 파일을 참조하세요.
