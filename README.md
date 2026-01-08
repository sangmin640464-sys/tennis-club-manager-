# 테니스 클럽 관리 시스템

범서 테니스 클럽을 위한 종합 관리 시스템입니다.

## 🚀 배포된 웹사이트

- **웹사이트**: https://lsm4861tennis.web.app
- **Firebase Console**: https://console.firebase.google.com/project/lsm4861tennis

## 사전 요구사항

- Node.js 18 이상
- Firebase 프로젝트 설정 (이미 완료됨)
- Firebase 서비스 계정 키 (`serviceAccountKey.json`)

## 설치 방법

1. 의존성 설치:
```bash
npm install
```

2. Firebase 설정:

**방법 1: serviceAccountKey.json 파일 사용 (로컬 개발용)**
- Firebase Console > 프로젝트 설정 > 서비스 계정
- "새 비공개 키 생성" 클릭하여 JSON 파일 다운로드
- 파일 이름을 `serviceAccountKey.json`으로 변경
- 프로젝트 루트 폴더에 배치

**방법 2: 환경 변수 사용**
프로젝트 루트에 `.env` 파일 생성 (선택사항):

```env
# 서버 포트 (선택사항, 기본값: 3001)
PORT=3001

# Node 환경 설정
NODE_ENV=development

# Firebase 설정 (serviceAccountKey.json 파일이 없을 경우)
# FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",...}'
# FIREBASE_DATABASE_URL=https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app
```

**참고:** 데이터는 Firebase Realtime Database에 저장됩니다.

3. 개발 서버 실행:
```bash
npm run dev
```

서버는 기본적으로 `http://localhost:3001`에서 실행됩니다.

## 데이터 저장

- 모든 데이터는 **Firebase Realtime Database**에 저장됩니다
- 데이터베이스 URL: `https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app`
- 다른 컴퓨터에서도 같은 Firebase 프로젝트를 사용하면 동일한 데이터에 접근 가능

## 빌드

프로덕션 빌드:
```bash
npm run build
npm start
```

## 주요 기능

1. **회원관리** - 회원 목록, 상세 정보, 납입금 관리
2. **예산관리** - 수입/지출 관리, 거래내역 조회 및 수정
3. **일정관리** - 클럽 일정 추가, 수정, 삭제 (관리자 모드)
4. **단체전관리** - 토너먼트 생성, 참가자 관리, 조 편성
5. **월례회관리** - 월례회 생성, 참석자 관리, 회의록
6. **관리자모드** - 비밀번호 관리, 데이터 백업/복구, 회원 파일 일괄 추가

## 주요 특징

- ✅ **Firebase Realtime Database**: 클라우드 기반 데이터 저장
- ✅ **Firebase Hosting & Functions**: 완전한 클라우드 배포
- ✅ **6개 핵심 기능**: 회원, 예산, 일정, 단체전, 월례회, 관리자
- ✅ **상세 정보 보기**: 회원/거래내역/일정 클릭 시 전체 정보 표시
- ✅ **관리자 모드 제한**: 일정 작성/수정은 관리자만 가능
- ✅ **자동 새로고침**: 파일 수정 시 브라우저 자동 새로고침
- ✅ **100MB 백업/복구**: 대용량 데이터 백업 지원

## Firebase 배포

### 배포하기
```bash
# Firebase CLI 설치
npm install -g firebase-tools

# Firebase 로그인
firebase login

# 빌드 및 배포
npm run firebase:deploy
```

### 개별 배포
```bash
# Hosting만 배포
npm run firebase:deploy:hosting

# Functions만 배포
npm run firebase:deploy:functions
```

## 다른 컴퓨터에서 작업하기

1. **GitHub에서 클론**:
   ```bash
   git clone https://github.com/your-username/your-repo-name.git
   cd your-repo-name
   npm install
   cd functions && npm install && cd ..
   ```

2. **serviceAccountKey.json 파일 배치**:
   - 현재 컴퓨터에서 복사하거나
   - Firebase Console에서 새로 생성

3. **Firebase 로그인**:
   ```bash
   firebase login
   ```

4. **개발 서버 실행**:
   ```bash
   npm run dev
   ```

## 참고사항

- 데이터는 Firebase Realtime Database에 저장됩니다
- 다른 컴퓨터에서도 같은 Firebase 프로젝트를 사용하면 동일한 데이터에 접근 가능
- `serviceAccountKey.json` 파일은 절대 GitHub에 업로드하지 마세요 (`.gitignore`에 포함됨)
- 자세한 설정 방법은 `GITHUB_SETUP.md` 및 `FIREBASE_SETUP.md` 참조