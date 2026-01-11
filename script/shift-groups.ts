import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function shiftGroups() {
  try {
    const dbPath = path.resolve(__dirname, "../data/database.json");
    
    console.log("================================================");
    console.log("🔄 조 재배치 시작...");
    console.log("================================================\n");
    console.log("재배치 계획:");
    console.log("  미배정 -> A");
    console.log("  A -> B");
    console.log("  B -> C");
    console.log("  C -> D");
    console.log("  D -> E");
    console.log("  E -> F");
    console.log("\n");

    // database.json 파일 읽기
    const dbData = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    const members = dbData.members || [];

    if (members.length === 0) {
      console.log("❌ 회원 데이터를 찾을 수 없습니다.");
      process.exit(1);
    }

    console.log(`📊 총 ${members.length}명의 회원 발견\n`);

    // 조별 인원 수 확인
    const groupCounts: Record<string, number> = {};
    members.forEach((member: any) => {
      const group = member.meetingGroup || "미배정";
      groupCounts[group] = (groupCounts[group] || 0) + 1;
    });

    console.log("현재 조별 인원:");
    Object.entries(groupCounts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([group, count]) => {
        console.log(`  ${group}: ${count}명`);
      });
    console.log("\n");

    // 역순으로 업데이트 (덮어쓰기 방지)
    // E -> F, D -> E, C -> D, B -> C, A -> B, 미배정 -> A 순서
    const mapping = [
      { from: "E", to: "F" },
      { from: "D", to: "E" },
      { from: "C", to: "D" },
      { from: "B", to: "C" },
      { from: "A", to: "B" },
      { from: null, to: "A" }, // 미배정
    ];

    let totalUpdated = 0;

    for (const { from, to } of mapping) {
      const membersInGroup = members.filter((m: any) => 
        from === null ? !m.meetingGroup : m.meetingGroup === from
      );
      
      if (membersInGroup.length > 0) {
        const groupLabel = from === null ? "미배정" : `${from}조`;
        console.log(`🔄 ${groupLabel} -> ${to}조 변경 중... (${membersInGroup.length}명)`);
        
        membersInGroup.forEach((member: any) => {
          const memberIndex = members.findIndex((m: any) => m.id === member.id);
          if (memberIndex !== -1) {
            members[memberIndex].meetingGroup = to;
          }
        });
        
        console.log(`✅ ${groupLabel} ${membersInGroup.length}명을 ${to}조로 변경 완료\n`);
        totalUpdated += membersInGroup.length;
      } else {
        const groupLabel = from === null ? "미배정" : `${from}조`;
        console.log(`⏭️  ${groupLabel}: 회원 없음 (건너뜀)\n`);
      }
    }

    // 변경된 데이터를 파일에 저장
    dbData.members = members;
    fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), "utf8");

    console.log("================================================");
    console.log(`✅ 조 재배치 완료! 총 ${totalUpdated}명의 회원이 재배치되었습니다.`);
    console.log("================================================\n");

    // 재배치 후 조별 인원 수 확인
    const updatedGroupCounts: Record<string, number> = {};
    members.forEach((member: any) => {
      const group = member.meetingGroup || "미배정";
      updatedGroupCounts[group] = (updatedGroupCounts[group] || 0) + 1;
    });

    console.log("재배치 후 조별 인원:");
    const groups = ["A", "B", "C", "D", "E", "F"];
    groups.forEach(group => {
      const count = updatedGroupCounts[group] || 0;
      console.log(`  ${group}조: ${count}명`);
    });
    
    const unassignedCount = updatedGroupCounts["미배정"] || 0;
    if (unassignedCount > 0) {
      console.log(`  미배정: ${unassignedCount}명`);
    }

    const totalAssigned = groups.reduce((sum, group) => sum + (updatedGroupCounts[group] || 0), 0);
    console.log(`\n총 배치된 회원: ${totalAssigned}명 / ${members.length}명`);
    console.log(`✅ 파일 저장 완료: ${dbPath}`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ 오류 발생:", error);
    process.exit(1);
  }
}

shiftGroups();
