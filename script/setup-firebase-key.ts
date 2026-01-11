import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function findFirebaseKeyFile(): string | null {
  const possibleNames = [
    "lsm4861tennis-firebase-adminsdk-fbsvc-3dc3f2ecca.json",
    "serviceAccountKey.json",
  ];

  const searchPaths = [
    path.resolve(__dirname, ".."), // 프로젝트 루트
    path.resolve(__dirname, "../.."), // 상위 디렉토리
    process.cwd(),
  ];

  for (const searchPath of searchPaths) {
    for (const fileName of possibleNames) {
      const filePath = path.resolve(searchPath, fileName);
      if (fs.existsSync(filePath)) {
        return filePath;
      }
    }
  }

  return null;
}

async function setupFirebaseKey() {
  try {
    const projectRoot = path.resolve(__dirname, "..");
    const targetPath = path.resolve(projectRoot, "serviceAccountKey.json");

    // 이미 serviceAccountKey.json이 있으면 확인
    if (fs.existsSync(targetPath)) {
      console.log("✅ serviceAccountKey.json 파일이 이미 존재합니다.");
      console.log(`위치: ${targetPath}\n`);
      return;
    }

    // 키 파일 찾기
    console.log("🔍 Firebase 키 파일 검색 중...\n");
    const keyFilePath = findFirebaseKeyFile();

    if (!keyFilePath) {
      console.log("❌ Firebase 키 파일을 찾을 수 없습니다.");
      console.log("다음 위치에서 파일을 찾습니다:");
      console.log("  - lsm4861tennis-firebase-adminsdk-fbsvc-3dc3f2ecca.json");
      console.log("  - serviceAccountKey.json");
      console.log("\n파일을 프로젝트 루트에 복사해주세요.");
      process.exit(1);
    }

    console.log(`✅ 키 파일 발견: ${keyFilePath}\n`);

    // 파일 복사
    const keyFileContent = fs.readFileSync(keyFilePath, "utf8");
    fs.writeFileSync(targetPath, keyFileContent, "utf8");

    console.log(`✅ serviceAccountKey.json 파일 생성 완료!`);
    console.log(`위치: ${targetPath}\n`);
    process.exit(0);
  } catch (error) {
    console.error("❌ 오류 발생:", error);
    process.exit(1);
  }
}

setupFirebaseKey();
