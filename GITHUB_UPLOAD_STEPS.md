# GitHub 업로드 단계별 가이드

## 📋 준비사항

### 1. Git 설치

Git이 설치되어 있지 않습니다. 먼저 설치하세요:

#### Windows
1. https://git-scm.com/download/win 에서 다운로드
2. 설치 시 "Add Git to PATH" 옵션 체크
3. 설치 완료 후 **PowerShell을 재시작**하세요

#### 설치 확인
```bash
git --version
```

### 2. GitHub 저장소 생성

1. https://github.com/new 접속
2. 저장소 정보 입력:
   - **Repository name**: `tennis-club-manager` (또는 원하는 이름)
   - **Description**: "범서 테니스 클럽 관리 시스템"
   - **Visibility**: **Private** 권장
   - **Initialize this repository with**: 모두 체크 해제
3. "Create repository" 클릭
4. 생성된 저장소 URL 복사 (예: `https://github.com/your-username/tennis-club-manager.git`)

---

## 🚀 업로드 명령어

Git 설치 후, 다음 명령어를 **순서대로** 실행하세요:

```bash
# 1. 프로젝트 폴더로 이동
cd "D:\MYPC\Downloads\Tennis-Club-Manager (2)\Tennis-Club-Manager"

# 2. Git 초기화
git init

# 3. 모든 파일 추가
git add .

# 4. 첫 커밋
git commit -m "Initial commit: Tennis Club Manager

- Firebase Realtime Database 마이그레이션 완료
- 6개 핵심 기능 구현 (회원관리, 예산관리, 일정관리, 단체전관리, 월례회관리, 관리자모드)
- 회원/거래내역/일정 상세 정보 보기 기능
- 클럽 일정 관리자 모드 제한
- 회원 파일 일괄 추가 기능
- 백업/복구 용량 100MB 지원
- Firebase Hosting & Functions 배포 완료"

# 5. GitHub 저장소 연결 (your-username과 repo-name을 실제 값으로 변경)
git remote add origin https://github.com/your-username/repo-name.git

# 6. 기본 브랜치 이름 설정
git branch -M main

# 7. GitHub에 업로드
git push -u origin main
```

---

## ✅ 업로드 전 확인

### 보안 파일 확인

다음 파일들이 **업로드되지 않습니다** (`.gitignore`에 포함됨):

- ✅ `serviceAccountKey.json` - Firebase 서비스 계정 키
- ✅ `.env` - 환경 변수
- ✅ `node_modules/` - 의존성 패키지
- ✅ `dist/` - 빌드 파일
- ✅ `functions/lib/` - Functions 빌드 파일

**안전하게 업로드할 수 있습니다!**

---

## 🔄 업로드 후 작업 동기화

### 변경사항 업로드 (현재 컴퓨터)

```bash
git add .
git commit -m "작업 내용 설명"
git push
```

### 다른 컴퓨터에서 다운로드

```bash
git clone https://github.com/your-username/repo-name.git
cd repo-name
npm install
cd functions
npm install
cd ..
```

---

## 💡 GitHub Desktop 사용 (더 쉬움)

Git CLI가 어렵다면 GitHub Desktop 사용:

1. https://desktop.github.com/ 에서 다운로드
2. GitHub 계정으로 로그인
3. "File" > "Add local repository"
4. 프로젝트 폴더 선택
5. "Publish repository" 클릭
6. 저장소 정보 입력 후 "Publish"

---

## ⚠️ 주의사항

1. **serviceAccountKey.json 파일**
   - GitHub에 업로드되지 않음 (안전)
   - 다른 컴퓨터에서 작업 시 **별도로 복사**해야 함
   - 또는 Firebase Console에서 새로 생성

2. **Private 저장소 권장**
   - 개인 프로젝트인 경우 Private 선택
   - 코드가 공개되지 않음

3. **정기적인 커밋**
   - 작업 완료 시마다 커밋
   - 의미 있는 커밋 메시지 작성

---

## 🎯 빠른 시작

1. **Git 설치**: https://git-scm.com/downloads
2. **PowerShell 재시작** (중요!)
3. **GitHub 저장소 생성**: https://github.com/new
4. 위의 명령어 실행

Git 설치가 완료되면 알려주세요. 바로 업로드를 도와드리겠습니다!
