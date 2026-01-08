# Firebase 설정 정보

## 프로젝트 정보
- **프로젝트 ID**: `lsm4861tennis`
- **Database URL**: `https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app`
- **지역**: `asia-southeast1` (아시아 남동부)

## 서버 측 설정 (Firebase Admin SDK)

### 방법 1: serviceAccountKey.json 파일 사용 (로컬 개발용)
1. Firebase Console > 프로젝트 설정 > 서비스 계정
2. "새 비공개 키 생성" 클릭
3. 다운로드한 JSON 파일을 `serviceAccountKey.json`으로 이름 변경
4. 프로젝트 루트 폴더에 복사

### 방법 2: 환경 변수 사용 (배포용)
`.env` 파일 또는 배포 플랫폼의 환경 변수에 설정:
```bash
FIREBASE_DATABASE_URL=https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"lsm4861tennis",...}'
```

## 클라이언트 측 설정 (Firebase Web SDK)

클라이언트 측 설정은 `client/src/lib/firebase.ts`에 이미 설정되어 있습니다.

필요시 다음과 같이 사용할 수 있습니다:

```typescript
import { database } from "@/lib/firebase";
import { ref, get, set } from "firebase/database";

// 데이터 읽기
const snapshot = await get(ref(database, "members"));
const members = snapshot.val();

// 데이터 쓰기
await set(ref(database, "members/member-id"), memberData);
```

## Firebase Console 접속
- [Firebase Console](https://console.firebase.google.com/project/lsm4861tennis)

## 보안 규칙 설정

Firebase Console > Realtime Database > 규칙에서 다음 규칙을 설정하세요:

```json
{
  "rules": {
    ".read": "auth != null",
    ".write": "auth != null"
  }
}
```

또는 더 세밀한 규칙:

```json
{
  "rules": {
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
    "$other": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

## 다음 단계

1. ✅ Firebase 설정 정보 반영 완료
2. ⏳ 서비스 계정 키 다운로드 (`serviceAccountKey.json`)
3. ⏳ `npm install` 실행
4. ⏳ `npm run dev` 실행하여 테스트
