import admin from "firebase-admin";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Firebase Admin 초기화
function initializeFirebase() {
  try {
    if (admin.apps && admin.apps.length > 0) {
      return; // 이미 초기화됨
    }
  } catch (e) {
    // apps가 없으면 계속 진행
  }
  
  try {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    const databaseURL = "https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app";

    if (serviceAccount) {
      const serviceAccountJson = JSON.parse(serviceAccount);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccountJson),
        databaseURL: databaseURL,
      });
    } else {
      // 여러 가능한 파일명 시도
      const possiblePaths = [
        path.resolve(process.cwd(), "serviceAccountKey.json"),
        path.resolve(process.cwd(), "lsm4861tennis-firebase-adminsdk-fbsvc-3dc3f2ecca.json"),
        path.resolve(__dirname, "../serviceAccountKey.json"),
        path.resolve(__dirname, "../lsm4861tennis-firebase-adminsdk-fbsvc-3dc3f2ecca.json"),
      ];
      
      let serviceAccountPath: string | null = null;
      for (const possiblePath of possiblePaths) {
        if (fs.existsSync(possiblePath)) {
          serviceAccountPath = possiblePath;
          console.log(`✅ 키 파일 찾음: ${serviceAccountPath}`);
          break;
        }
      }
      
      if (serviceAccountPath) {
        const serviceAccountKey = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccountKey),
          databaseURL: databaseURL,
        });
        console.log(`✅ Firebase 초기화 완료 (데이터베이스: ${databaseURL})\n`);
      } else {
        console.log("⚠️  키 파일을 찾을 수 없어 기본 인증을 시도합니다...");
        admin.initializeApp({
          databaseURL: databaseURL,
        });
      }
    }
  } catch (error) {
    console.error("❌ Firebase Admin 초기화 실패:", error);
    throw error;
  }
}

async function uploadData() {
  try {
    initializeFirebase();
    const db = admin.database();

    // database.json 파일 읽기
    const dbPath = path.resolve(__dirname, "../data/database.json");
    const dbData = JSON.parse(fs.readFileSync(dbPath, "utf8"));

    console.log("================================================");
    console.log("📤 Firebase Realtime Database에 데이터 업로드 시작...");
    console.log("================================================\n");

    // 각 테이블별로 데이터 업로드
    const tables = [
      "users",
      "members",
      "courts",
      "bookings",
      "payments",
      "clubSettings",
      "clubEvents",
      "tournaments",
      "tournamentEntries",
      "monthlyMeetings",
      "meetingEntries",
    ];

    for (const table of tables) {
      const data = dbData[table];
      if (data && Array.isArray(data) && data.length > 0) {
        console.log(`📝 ${table} 업로드 중... (${data.length}개 항목)`);
        
        // 배열을 객체로 변환 (id를 키로 사용)
        const dataObj: Record<string, any> = {};
        for (const item of data) {
          if (item.id) {
            dataObj[item.id] = item;
          }
        }

        await db.ref(`/${table}`).set(dataObj);
        console.log(`✅ ${table} 업로드 완료!\n`);
      } else {
        console.log(`⏭️  ${table}: 데이터 없음 (건너뜀)\n`);
      }
    }

    console.log("================================================");
    console.log("✅ 모든 데이터 업로드 완료!");
    console.log("================================================\n");

    // 업로드된 데이터 확인
    console.log("📊 업로드된 데이터 확인 중...\n");
    for (const table of tables) {
      const snapshot = await db.ref(`/${table}`).once("value");
      const count = snapshot.val() ? Object.keys(snapshot.val()).length : 0;
      console.log(`  ${table}: ${count}개`);
    }

    console.log("\n✅ 완료!");
    process.exit(0);
  } catch (error) {
    console.error("❌ 오류 발생:", error);
    process.exit(1);
  }
}

uploadData();
