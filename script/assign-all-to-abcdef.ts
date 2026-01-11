import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function assignAllToABCDEF() {
  try {
    const dbPath = path.resolve(__dirname, "../data/database.json");
    
    console.log("================================================");
    console.log("🔄 모든 회원을 ABCDEF 조에 균등 배치...");
    console.log("================================================\n");

    // database.json 파일 읽기
    const dbData = JSON.parse(fs.readFileSync(dbPath, "utf8"));
    const members = dbData.members || [];

    if (members.length === 0) {
      console.log("❌ 회원 데이터를 찾을 수 없습니다.");
      process.exit(1);
    }

    console.log(`📊 총 ${members.length}명의 회원 발견\n`);

    // 현재 조별 인원 수 확인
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

    // ABCDEF 조 정의
    const groups = ["A", "B", "C", "D", "E", "F"];
    
    // 모든 회원을 조별로 분류
    const membersByGroup: Record<string, any[]> = {};
    const unassignedMembers: any[] = [];
    
    groups.forEach(group => {
      membersByGroup[group] = [];
    });
    
    members.forEach((member: any) => {
      if (member.meetingGroup && groups.includes(member.meetingGroup)) {
        membersByGroup[member.meetingGroup].push(member);
      } else {
        unassignedMembers.push(member);
      }
    });

    // 각 조의 현재 인원 수
    const currentCounts = groups.map(group => ({
      group,
      count: membersByGroup[group].length
    }));

    console.log(`📋 미배정 회원: ${unassignedMembers.length}명\n`);

    // 미배정 회원들을 가장 적은 인원을 가진 조에 순서대로 배치
    unassignedMembers.forEach((member) => {
      // 현재 가장 적은 인원을 가진 조 찾기
      const sortedGroups = [...currentCounts].sort((a, b) => {
        if (a.count !== b.count) return a.count - b.count;
        return a.group.localeCompare(b.group);
      });
      const targetGroup = sortedGroups[0];
      
      // 회원 배치
      const memberIndex = members.findIndex((m: any) => m.id === member.id);
      if (memberIndex !== -1) {
        members[memberIndex].meetingGroup = targetGroup.group;
        targetGroup.count++;
      }
    });

    // 변경된 데이터를 파일에 저장
    dbData.members = members;
    fs.writeFileSync(dbPath, JSON.stringify(dbData, null, 2), "utf8");

    console.log(`✅ ${unassignedMembers.length}명의 미배정 회원을 배치 완료!\n`);

    // 최종 조별 인원 수 확인
    const finalGroupCounts: Record<string, number> = {};
    members.forEach((member: any) => {
      const group = member.meetingGroup || "미배정";
      finalGroupCounts[group] = (finalGroupCounts[group] || 0) + 1;
    });

    console.log("================================================");
    console.log("✅ 배치 완료!");
    console.log("================================================\n");

    console.log("최종 조별 인원:");
    groups.forEach(group => {
      const count = finalGroupCounts[group] || 0;
      console.log(`  ${group}조: ${count}명`);
    });
    
    const unassignedCount = finalGroupCounts["미배정"] || 0;
    if (unassignedCount > 0) {
      console.log(`  미배정: ${unassignedCount}명`);
    }

    const totalAssigned = groups.reduce((sum, group) => sum + (finalGroupCounts[group] || 0), 0);
    console.log(`\n총 배치된 회원: ${totalAssigned}명 / ${members.length}명`);
    console.log(`✅ 파일 저장 완료: ${dbPath}`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ 오류 발생:", error);
    process.exit(1);
  }
}

assignAllToABCDEF();
