import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function restoreFromBackup() {
  try {
    const backupPath = "d:\\MYPC\\Documents\\카카오톡 받은 파일\\beomseocorp_backup_2026-01-11.json";
    const dbPath = path.resolve(__dirname, "../data/database.json");
    
    console.log("================================================");
    console.log("🔄 백업 파일에서 데이터 복원 시작...");
    console.log("================================================\n");

    // 백업 파일 읽기
    const backupData = JSON.parse(fs.readFileSync(backupPath, "utf8"));
    const members = backupData.members || [];

    console.log(`📊 백업 파일에서 ${members.length}명의 회원 발견\n`);

    // 현재 database.json 읽기 (다른 데이터 유지)
    const currentDb = JSON.parse(fs.readFileSync(dbPath, "utf8"));

    // 조별 인원 수 확인 (백업 파일 기준)
    const groupCounts: Record<string, number> = {};
    const sGroupMembers: any[] = [];
    const unassignedMembers: any[] = [];

    members.forEach((member: any) => {
      const group = member.meetingGroup || "미배정";
      groupCounts[group] = (groupCounts[group] || 0) + 1;
      
      if (member.meetingGroup === "S") {
        sGroupMembers.push(member);
      }
      if (!member.meetingGroup) {
        unassignedMembers.push(member);
      }
    });

    console.log("백업 파일 기준 조별 인원:");
    Object.entries(groupCounts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([group, count]) => {
        console.log(`  ${group}: ${count}명`);
      });
    console.log(`\n📋 S조 회원: ${sGroupMembers.length}명`);
    console.log(`📋 미배정 회원: ${unassignedMembers.length}명\n`);

    // S조 회원들을 미배정으로 변경
    console.log(`🔄 S조 ${sGroupMembers.length}명을 미배정으로 변경 중...`);
    sGroupMembers.forEach((member) => {
      member.meetingGroup = null;
    });
    console.log(`✅ S조 회원들을 미배정으로 변경 완료!\n`);

    // 조 배치에서 빠진 회원 찾기 (meetingGroup이 null이거나 없는 회원)
    const membersWithoutGroup = members.filter((m: any) => !m.meetingGroup);
    console.log(`📋 조 배치에서 빠진 회원: ${membersWithoutGroup.length}명\n`);

    // database.json 업데이트
    currentDb.members = members;
    
    // 다른 데이터는 백업 파일에서 가져오기
    if (backupData.payments) currentDb.payments = backupData.payments;
    if (backupData.courts) currentDb.courts = backupData.courts;
    if (backupData.bookings) currentDb.bookings = backupData.bookings;
    if (backupData.tournaments) currentDb.tournaments = backupData.tournaments;
    if (backupData.tournamentEntries) currentDb.tournamentEntries = backupData.tournamentEntries;
    if (backupData.monthlyMeetings) currentDb.monthlyMeetings = backupData.monthlyMeetings;
    if (backupData.meetingEntries) currentDb.meetingEntries = backupData.meetingEntries;
    if (backupData.clubSettings) currentDb.clubSettings = backupData.clubSettings;

    // 파일 저장
    fs.writeFileSync(dbPath, JSON.stringify(currentDb, null, 2), "utf8");

    // 최종 조별 인원 수 확인
    const finalGroupCounts: Record<string, number> = {};
    members.forEach((member: any) => {
      const group = member.meetingGroup || "미배정";
      finalGroupCounts[group] = (finalGroupCounts[group] || 0) + 1;
    });

    console.log("================================================");
    console.log("✅ 복원 완료!");
    console.log("================================================\n");

    console.log("최종 조별 인원:");
    const groups = ["A", "B", "C", "D", "E", "F"];
    groups.forEach(group => {
      const count = finalGroupCounts[group] || 0;
      console.log(`  ${group}조: ${count}명`);
    });
    
    const unassignedCount = finalGroupCounts["미배정"] || 0;
    console.log(`  미배정: ${unassignedCount}명`);

    const totalAssigned = groups.reduce((sum, group) => sum + (finalGroupCounts[group] || 0), 0);
    console.log(`\n총 배치된 회원: ${totalAssigned}명 / ${members.length}명`);
    console.log(`✅ 파일 저장 완료: ${dbPath}`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ 오류 발생:", error);
    process.exit(1);
  }
}

restoreFromBackup();
