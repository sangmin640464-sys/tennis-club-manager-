import * as schema from "@shared/schema";
import * as admin from "firebase-admin";

// Firebase Admin 초기화 함수
function initializeFirebase() {
  if (!admin.apps.length) {
    try {
      // 환경 변수에서 Firebase 설정 읽기
      const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
      
      if (serviceAccount) {
        // JSON 문자열로 저장된 경우 파싱
        const serviceAccountJson = JSON.parse(serviceAccount);
            admin.initializeApp({
              credential: admin.credential.cert(serviceAccountJson),
              databaseURL: process.env.FIREBASE_DATABASE_URL || `https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app`,
            });
      } else {
        // 로컬 개발용: serviceAccountKey.json 파일 사용
        try {
          // 동기적으로 파일 읽기 (fs 모듈 사용)
          const fs = require("fs");
          const path = require("path");
          const serviceAccountPath = path.resolve(process.cwd(), "serviceAccountKey.json");
          
          if (fs.existsSync(serviceAccountPath)) {
            const serviceAccountKey = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
            admin.initializeApp({
              credential: admin.credential.cert(serviceAccountKey),
              databaseURL: process.env.FIREBASE_DATABASE_URL || `https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app`,
            });
          } else {
            // 파일이 없으면 기본 초기화 (Firebase Functions 환경에서 자동 인증)
            admin.initializeApp({
              databaseURL: process.env.FIREBASE_DATABASE_URL || `https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app`,
            });
          }
        } catch (fileError) {
          // 파일이 없으면 기본 초기화 (Firebase Functions 환경에서 자동 인증)
          admin.initializeApp({
            databaseURL: process.env.FIREBASE_DATABASE_URL || (process.env.GCLOUD_PROJECT ? `https://${process.env.GCLOUD_PROJECT}-default-rtdb.firebaseio.com` : undefined),
          });
        }
      }
    } catch (error) {
      console.error("Firebase Admin 초기화 실패:", error);
      throw error;
    }
  }
}

// Firebase 초기화 실행
initializeFirebase();

// Firebase Realtime Database 참조
const firebaseDb = admin.database();

// 데이터베이스 구조
interface Database {
  users: schema.User[];
  members: schema.Member[];
  courts: schema.Court[];
  bookings: schema.Booking[];
  payments: schema.Payment[];
  clubSettings: schema.ClubSettings[];
  clubEvents: schema.ClubEvent[];
  tournaments: schema.Tournament[];
  tournamentEntries: schema.TournamentEntry[];
  monthlyMeetings: schema.MonthlyMeeting[];
  meetingEntries: schema.MeetingEntry[];
}

// 기본 데이터베이스 구조
const defaultDatabase: Database = {
  users: [],
  members: [],
  courts: [],
  bookings: [],
  payments: [],
  clubSettings: [],
  clubEvents: [],
  tournaments: [],
  tournamentEntries: [],
  monthlyMeetings: [],
  meetingEntries: [],
};

// Firebase Realtime Database에서 데이터 읽기
async function readDatabase(): Promise<Database> {
  try {
    const snapshot = await firebaseDb.ref("/").once("value");
    const data = snapshot.val();
    
    if (data) {
      return {
        users: data.users || [],
        members: data.members || [],
        courts: data.courts || [],
        bookings: data.bookings || [],
        payments: data.payments || [],
        clubSettings: data.clubSettings || [],
        clubEvents: data.clubEvents || [],
        tournaments: data.tournaments || [],
        tournamentEntries: data.tournamentEntries || [],
        monthlyMeetings: data.monthlyMeetings || [],
        meetingEntries: data.meetingEntries || [],
      };
    }
  } catch (error) {
    console.error("Error reading database:", error);
  }
  return { ...defaultDatabase };
}

// Firebase Realtime Database에 데이터 쓰기
async function writeDatabase(data: Database): Promise<void> {
  try {
    await firebaseDb.ref("/").set(data);
  } catch (error) {
    console.error("Error writing database:", error);
    throw error;
  }
}

// 테이블별 데이터 읽기/쓰기 헬퍼 함수
async function getTableData<T>(tableName: keyof Database): Promise<T[]> {
  try {
    const snapshot = await firebaseDb.ref(`/${tableName}`).once("value");
    const data = snapshot.val();
    return data ? Object.values(data) : [];
  } catch (error) {
    console.error(`Error reading ${tableName}:`, error);
    return [];
  }
}

async function setTableData<T>(tableName: keyof Database, data: T[]): Promise<void> {
  try {
    // 배열을 객체로 변환 (Firebase Realtime Database는 배열을 객체로 저장)
    const dataObj: Record<string, T> = {};
    data.forEach((item: any) => {
      if (item.id) {
        dataObj[item.id] = item;
      }
    });
    await firebaseDb.ref(`/${tableName}`).set(dataObj);
  } catch (error) {
    console.error(`Error writing ${tableName}:`, error);
    throw error;
  }
}

async function addTableItem<T>(tableName: keyof Database, item: T): Promise<void> {
  try {
    const itemWithId = item as any;
    if (itemWithId.id) {
      await firebaseDb.ref(`/${tableName}/${itemWithId.id}`).set(itemWithId);
    }
  } catch (error) {
    console.error(`Error adding ${tableName} item:`, error);
    throw error;
  }
}

async function updateTableItem<T>(tableName: keyof Database, id: string, updates: Partial<T>): Promise<void> {
  try {
    await firebaseDb.ref(`/${tableName}/${id}`).update(updates);
  } catch (error) {
    console.error(`Error updating ${tableName} item:`, error);
    throw error;
  }
}

async function deleteTableItem(tableName: keyof Database, id: string): Promise<void> {
  try {
    await firebaseDb.ref(`/${tableName}/${id}`).remove();
  } catch (error) {
    console.error(`Error deleting ${tableName} item:`, error);
    throw error;
  }
}

// 테이블 접근 헬퍼 함수들 (기존 인터페이스 유지)
export const dbHelper = {
  users: {
    select: async () => await getTableData<schema.User>("users"),
    insert: async (data: schema.User) => {
      await addTableItem("users", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.User>) => {
      await updateTableItem("users", id, data);
      const updated = await firebaseDb.ref(`/users/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("users", id);
      return [{}];
    },
  },
  members: {
    select: async () => await getTableData<schema.Member>("members"),
    insert: async (data: schema.Member) => {
      await addTableItem("members", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.Member>) => {
      await updateTableItem("members", id, data);
      const updated = await firebaseDb.ref(`/members/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("members", id);
      return [{}];
    },
  },
  courts: {
    select: async () => await getTableData<schema.Court>("courts"),
    insert: async (data: schema.Court) => {
      await addTableItem("courts", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.Court>) => {
      await updateTableItem("courts", id, data);
      const updated = await firebaseDb.ref(`/courts/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("courts", id);
      return [{}];
    },
  },
  bookings: {
    select: async () => await getTableData<schema.Booking>("bookings"),
    insert: async (data: schema.Booking) => {
      await addTableItem("bookings", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.Booking>) => {
      await updateTableItem("bookings", id, data);
      const updated = await firebaseDb.ref(`/bookings/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("bookings", id);
      return [{}];
    },
  },
  payments: {
    select: async () => await getTableData<schema.Payment>("payments"),
    insert: async (data: schema.Payment) => {
      await addTableItem("payments", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.Payment>) => {
      await updateTableItem("payments", id, data);
      const updated = await firebaseDb.ref(`/payments/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("payments", id);
      return [{}];
    },
  },
  clubSettings: {
    select: async () => await getTableData<schema.ClubSettings>("clubSettings"),
    insert: async (data: schema.ClubSettings) => {
      await addTableItem("clubSettings", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.ClubSettings>) => {
      await updateTableItem("clubSettings", id, data);
      const updated = await firebaseDb.ref(`/clubSettings/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("clubSettings", id);
      return [{}];
    },
  },
  clubEvents: {
    select: async () => await getTableData<schema.ClubEvent>("clubEvents"),
    insert: async (data: schema.ClubEvent) => {
      await addTableItem("clubEvents", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.ClubEvent>) => {
      await updateTableItem("clubEvents", id, data);
      const updated = await firebaseDb.ref(`/clubEvents/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("clubEvents", id);
      return [{}];
    },
  },
  tournaments: {
    select: async () => await getTableData<schema.Tournament>("tournaments"),
    insert: async (data: schema.Tournament) => {
      await addTableItem("tournaments", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.Tournament>) => {
      await updateTableItem("tournaments", id, data);
      const updated = await firebaseDb.ref(`/tournaments/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("tournaments", id);
      return [{}];
    },
  },
  tournamentEntries: {
    select: async () => await getTableData<schema.TournamentEntry>("tournamentEntries"),
    insert: async (data: schema.TournamentEntry) => {
      await addTableItem("tournamentEntries", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.TournamentEntry>) => {
      await updateTableItem("tournamentEntries", id, data);
      const updated = await firebaseDb.ref(`/tournamentEntries/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("tournamentEntries", id);
      return [{}];
    },
  },
  monthlyMeetings: {
    select: async () => await getTableData<schema.MonthlyMeeting>("monthlyMeetings"),
    insert: async (data: schema.MonthlyMeeting) => {
      await addTableItem("monthlyMeetings", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.MonthlyMeeting>) => {
      await updateTableItem("monthlyMeetings", id, data);
      const updated = await firebaseDb.ref(`/monthlyMeetings/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("monthlyMeetings", id);
      return [{}];
    },
  },
  meetingEntries: {
    select: async () => await getTableData<schema.MeetingEntry>("meetingEntries"),
    insert: async (data: schema.MeetingEntry) => {
      await addTableItem("meetingEntries", data);
      return [data];
    },
    update: async (id: string, data: Partial<schema.MeetingEntry>) => {
      await updateTableItem("meetingEntries", id, data);
      const updated = await firebaseDb.ref(`/meetingEntries/${id}`).once("value");
      return updated.val() ? [updated.val()] : [];
    },
    delete: async (id: string) => {
      await deleteTableItem("meetingEntries", id);
      return [{}];
    },
  },
};

// 기존 인터페이스 호환성을 위한 래퍼
export const db = {
  users: {
    select: () => dbHelper.users.select(),
    insert: (data: schema.User) => dbHelper.users.insert(data),
    update: (id: string, data: Partial<schema.User>) => dbHelper.users.update(id, data),
    delete: (id: string) => dbHelper.users.delete(id),
  },
  members: {
    select: () => dbHelper.members.select(),
    insert: (data: schema.Member) => dbHelper.members.insert(data),
    update: (id: string, data: Partial<schema.Member>) => dbHelper.members.update(id, data),
    delete: (id: string) => dbHelper.members.delete(id),
  },
  courts: {
    select: () => dbHelper.courts.select(),
    insert: (data: schema.Court) => dbHelper.courts.insert(data),
    update: (id: string, data: Partial<schema.Court>) => dbHelper.courts.update(id, data),
    delete: (id: string) => dbHelper.courts.delete(id),
  },
  bookings: {
    select: () => dbHelper.bookings.select(),
    insert: (data: schema.Booking) => dbHelper.bookings.insert(data),
    update: (id: string, data: Partial<schema.Booking>) => dbHelper.bookings.update(id, data),
    delete: (id: string) => dbHelper.bookings.delete(id),
  },
  payments: {
    select: () => dbHelper.payments.select(),
    insert: (data: schema.Payment) => dbHelper.payments.insert(data),
    update: (id: string, data: Partial<schema.Payment>) => dbHelper.payments.update(id, data),
    delete: (id: string) => dbHelper.payments.delete(id),
  },
  clubSettings: {
    select: () => dbHelper.clubSettings.select(),
    insert: (data: schema.ClubSettings) => dbHelper.clubSettings.insert(data),
    update: (id: string, data: Partial<schema.ClubSettings>) => dbHelper.clubSettings.update(id, data),
    delete: (id: string) => dbHelper.clubSettings.delete(id),
  },
  clubEvents: {
    select: () => dbHelper.clubEvents.select(),
    insert: (data: schema.ClubEvent) => dbHelper.clubEvents.insert(data),
    update: (id: string, data: Partial<schema.ClubEvent>) => dbHelper.clubEvents.update(id, data),
    delete: (id: string) => dbHelper.clubEvents.delete(id),
  },
  tournaments: {
    select: () => dbHelper.tournaments.select(),
    insert: (data: schema.Tournament) => dbHelper.tournaments.insert(data),
    update: (id: string, data: Partial<schema.Tournament>) => dbHelper.tournaments.update(id, data),
    delete: (id: string) => dbHelper.tournaments.delete(id),
  },
  tournamentEntries: {
    select: () => dbHelper.tournamentEntries.select(),
    insert: (data: schema.TournamentEntry) => dbHelper.tournamentEntries.insert(data),
    update: (id: string, data: Partial<schema.TournamentEntry>) => dbHelper.tournamentEntries.update(id, data),
    delete: (id: string) => dbHelper.tournamentEntries.delete(id),
  },
  monthlyMeetings: {
    select: () => dbHelper.monthlyMeetings.select(),
    insert: (data: schema.MonthlyMeeting) => dbHelper.monthlyMeetings.insert(data),
    update: (id: string, data: Partial<schema.MonthlyMeeting>) => dbHelper.monthlyMeetings.update(id, data),
    delete: (id: string) => dbHelper.monthlyMeetings.delete(id),
  },
  meetingEntries: {
    select: () => dbHelper.meetingEntries.select(),
    insert: (data: schema.MeetingEntry) => dbHelper.meetingEntries.insert(data),
    update: (id: string, data: Partial<schema.MeetingEntry>) => dbHelper.meetingEntries.update(id, data),
    delete: (id: string) => dbHelper.meetingEntries.delete(id),
  },
};

// 데이터베이스 초기화 함수
export async function ensureTablesExist() {
  console.log("Ensuring Firebase Realtime Database is initialized...");
  try {
    const snapshot = await firebaseDb.ref("/").once("value");
    if (!snapshot.exists()) {
      console.log("Database doesn't exist, initializing...");
      await writeDatabase(defaultDatabase);
      console.log("Database initialized successfully");
    } else {
      console.log("Database already exists");
    }
  } catch (error) {
    console.error("Database initialization error:", error);
    throw error;
  }
}
