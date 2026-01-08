# GitHub 저장 가이드

## 📋 GitHub에 프로젝트 저장하기

### 1단계: Git 설치

Git이 설치되어 있지 않습니다. 다음 중 하나를 설치하세요:

#### 방법 A: Git CLI 설치 (권장)
1. https://git-scm.com/downloads 에서 다운로드
2. 설치 완료 후 PowerShell을 **재시작**하세요
3. 설치 확인:
   ```bash
   git --version
   ```

#### 방법 B: GitHub Desktop 설치 (더 쉬움)
1. https://desktop.github.com/ 에서 다운로드
2. GitHub Desktop으로 저장소 관리 가능

---

### 2단계: GitHub 저장소 생성

1. https://github.com/new 접속
2. 저장소 정보 입력:
   - **Repository name**: `tennis-club-manager` (또는 원하는 이름)
   - **Description**: "Tennis Club Management System with Firebase"
   - **Visibility**: **Private** 권장 (개인 프로젝트인 경우)
   - **Initialize this repository with**: 모두 체크 해제 (이미 파일이 있으므로)
3. "Create repository" 클릭
4. 생성된 저장소 URL 복사 (예: `https://github.com/your-username/tennis-club-manager.git`)

---

### 3단계: 프로젝트 업로드

#### Git CLI 사용 시

```bash
# 1. 프로젝트 폴더로 이동
cd "D:\MYPC\Downloads\Tennis-Club-Manager (2)\Tennis-Club-Manager"

# 2. Git 초기화
git init

# 3. 모든 파일 추가
git add .

# 4. 첫 커밋
git commit -m "Initial commit: Tennis Club Manager with Firebase Realtime Database

- Firebase Realtime Database 마이그레이션 완료
- 6개 핵심 기능 구현 (회원관리, 예산관리, 일정관리, 단체전관리, 월례회관리, 관리자모드)
- 회원/거래내역/일정 상세 정보 보기 기능 추가
- 관리자 모드 제한 기능 추가
- 회원 파일 일괄 추가 기능
- 백업/복구 용량 100MB 지원"

# 5. GitHub 저장소 연결 (your-username과 repo-name을 실제 값으로 변경)
git remote add origin https://github.com/your-username/repo-name.git

# 6. 기본 브랜치 이름 설정
git branch -M main

# 7. GitHub에 업로드
git push -u origin main
```

#### GitHub Desktop 사용 시

1. GitHub Desktop 실행
2. "File" > "Add local repository" 클릭
3. 프로젝트 폴더 선택: `D:\MYPC\Downloads\Tennis-Club-Manager (2)\Tennis-Club-Manager`
4. "Publish repository" 클릭
5. 저장소 정보 입력 및 "Publish" 클릭

---

## ✅ 저장 전 확인 사항

### 보안 파일 확인

다음 파일들이 `.gitignore`에 포함되어 있어 **업로드되지 않습니다**:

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

## ⚠️ 주의사항

1. **serviceAccountKey.json 파일**
   - GitHub에 업로드되지 않음 (`.gitignore`에 포함)
   - 다른 컴퓨터에서 작업 시 **별도로 복사**해야 함
   - 또는 Firebase Console에서 새로 생성

2. **Private 저장소 권장**
   - 개인 프로젝트인 경우 Private 선택
   - Public으로 공개 시 주의 필요

3. **정기적인 커밋**
   - 작업 완료 시마다 커밋
   - 의미 있는 커밋 메시지 작성

---

## 📝 커밋 메시지 예시

```bash
# 기능 추가
git commit -m "feat: 회원 상세 정보 보기 기능 추가"

# 버그 수정
git commit -m "fix: 일정 추가 버튼 표시 오류 수정"

# 문서 업데이트
git commit -m "docs: README 업데이트"

# 스타일 변경
git commit -m "style: 코드 포맷팅"
```

---

## 🎯 빠른 시작

1. **Git 설치**: https://git-scm.com/downloads
2. **GitHub 저장소 생성**: https://github.com/new
3. 위의 3단계 명령어 실행

Git 설치가 완료되면 알려주세요. 바로 업로드를 도와드리겠습니다!
