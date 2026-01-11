# Firebase 키 파일 설정 방법

## 1. 키 파일 위치 확인

Firebase 키 파일(`lsm4861tennis-firebase-adminsdk-fbsvc-3dc3f2ecca.json`)을 다음 위치 중 하나에 두세요:

- 프로젝트 루트: `Tennis-Club-Manager/serviceAccountKey.json`
- 또는 원본 파일명으로 프로젝트 루트에 복사

## 2. 키 파일 복사 방법

키 파일이 다른 위치에 있다면, 프로젝트 루트로 복사하세요:

```powershell
# 예시: Downloads 폴더에 키 파일이 있는 경우
Copy-Item "D:\MYPC\Downloads\lsm4861tennis-firebase-adminsdk-fbsvc-3dc3f2ecca.json" -Destination "D:\MYPC\Downloads\Tennis-Club-Manager (2)\Tennis-Club-Manager\serviceAccountKey.json"
```

## 3. 데이터 업로드 및 배포

키 파일이 준비되면:

```powershell
cd "D:\MYPC\Downloads\Tennis-Club-Manager (2)\Tennis-Club-Manager"

# 데이터 업로드
npx tsx script/upload-to-firebase.ts

# 배포
npm run firebase:deploy
```

## Firebase 데이터베이스 정보

- **프로젝트 ID**: lsm4861tennis
- **Database URL**: https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app
