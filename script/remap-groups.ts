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
        try {
          const serviceAccountPath = path.resolve(process.cwd(), "serviceAccountKey.json");
          if (fs.existsSync(serviceAccountPath)) {
            const serviceAccountKey = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
            admin.initializeApp({
              credential: admin.credential.cert(serviceAccountKey),
              databaseURL: databaseURL,
            });
          } else {
            admin.initializeApp({
              databaseURL: databaseURL,
            });
          }
        } catch (fileError) {
          admin.initializeApp({
            databaseURL: databaseURL,
          });
        }
      }
    } catch (error) {
      console.error("Firebase Admin 초기화 실패:", error);
      throw error;
    }
  } catch (error) {
    console.error("Firebase Admin 초기화 실패:", error);
    throw error;
  }
}

async function remapGroups() {
  try {
    initializeFirebase();
    const db = admin.database();

    console.log("================================================");
    console.log("🔄 S조 회원을 미배정으로 변경 시작...");
    console.log("================================================\n");

    // 모든 회원 가져오기
    const membersSnapshot = await db.ref("/members").once("value");
    const members = membersSnapshot.val();

    if (!members) {
      console.log("❌ 회원 데이터를 찾을 수 없습니다.");
      process.exit(1);
    }

    const memberArray = Object.values(members) as any[];
    console.log(`📊 총 ${memberArray.length}명의 회원 발견\n`);

    // S조 회원 찾기
    const sGroupMembers = memberArray.filter((m) => m.meetingGroup === "S");
    
    if (sGroupMembers.length === 0) {
      console.log("⚠️  S조에 속한 회원이 없습니다.");
      process.exit(0);
    }

    console.log(`📋 S조 회원 ${sGroupMembers.length}명 발견:\n`);
    sGroupMembers.forEach((member, index) => {
      console.log(`  ${index + 1}. ${member.name} (ID: ${member.id})`);
    });
    console.log("\n");

    // S조 회원들을 미배정(null)으로 변경
    console.log(`🔄 S조 ${sGroupMembers.length}명을 미배정으로 변경 중...`);
    
    const updates: Record<string, any> = {};
    sGroupMembers.forEach((member) => {
      updates[`/members/${member.id}/meetingGroup`] = null;
    });

    await db.ref().update(updates);
    console.log(`✅ S조 ${sGroupMembers.length}명을 미배정으로 변경 완료!\n`);

    console.log("================================================");
    console.log(`✅ 재배치 완료! 총 ${sGroupMembers.length}명의 회원이 미배정으로 이동되었습니다.`);
    console.log("================================================\n");

    // 재배치 후 조별 인원 수 확인
    const updatedSnapshot = await db.ref("/members").once("value");
    const updatedMembers = updatedSnapshot.val();
    const updatedMemberArray = Object.values(updatedMembers) as any[];
    
    const updatedGroupCounts: Record<string, number> = {};
    updatedMemberArray.forEach((member) => {
      const group = member.meetingGroup || "미배정";
      updatedGroupCounts[group] = (updatedGroupCounts[group] || 0) + 1;
    });

    console.log("재배치 후 조별 인원:");
    Object.entries(updatedGroupCounts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([group, count]) => {
        console.log(`  ${group}: ${count}명`);
      });

    console.log("\n✅ 완료!");
    process.exit(0);
  } catch (error) {
    console.error("❌ 오류 발생:", error);
    process.exit(1);
  }
}

remapGroups();
