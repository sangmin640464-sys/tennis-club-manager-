// Firebase 클라이언트 설정 (필요시 사용)
// 현재는 서버 측 API를 통해 데이터를 가져오므로 사용하지 않지만,
// 나중에 실시간 업데이트나 직접 데이터베이스 접근이 필요할 때 사용할 수 있습니다.

import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAnalytics } from "firebase/analytics";

// Firebase 설정
const firebaseConfig = {
  apiKey: "AIzaSyBvmHpKGPncLPowLGcBItfzvYzRj99yrSs",
  authDomain: "lsm4861tennis.firebaseapp.com",
  databaseURL: "https://lsm4861tennis-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "lsm4861tennis",
  storageBucket: "lsm4861tennis.firebasestorage.app",
  messagingSenderId: "475091109158",
  appId: "1:475091109158:web:addc7e59e31c268e58ade7",
  measurementId: "G-MMBRJJ5ZCK"
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);

// Realtime Database 참조 (필요시 사용)
export const database = getDatabase(app);

// Analytics (선택사항)
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

export default app;
