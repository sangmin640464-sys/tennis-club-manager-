// Functions용 간단한 타입 정의
// 원본 schema.ts의 타입만 추출

export interface User {
  id: string;
  username: string;
  password: string;
}

export interface Member {
  id: string;
  name: string;
  role: string;
  phone: string;
  birthYear: string;
  points: number;
  paymentMethod: string;
  unpaidAmount: number;
  status: string;
  meetingGroup?: string | null;
}

export interface Court {
  id: string;
  name: string;
  type: string;
  status: string;
  hourlyRate: number;
}

export interface Booking {
  id: string;
  courtId: string;
  memberId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: string;
}

export interface Payment {
  id: string;
  memberId?: string | null;
  amount: number;
  flow: string;
  category: string;
  type: string;
  status: string;
  date: string;
  description?: string | null;
}

export interface ClubSettings {
  id: string;
  clubName: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  openingTime: string;
  closingTime: string;
}

export interface ClubEvent {
  id: string;
  title: string;
  date: string;
  time?: string | null;
  description?: string | null;
}

export interface Tournament {
  id: string;
  name: string;
  year: string;
  description?: string | null;
}

export interface TournamentEntry {
  id: string;
  tournamentId: string;
  memberId: string;
  division: string;
  isLeader: number;
}

export interface MonthlyMeeting {
  id: string;
  year: string;
  month: string;
}

export interface MeetingEntry {
  id: string;
  meetingId: string;
  memberId: string;
  attended: number;
  notes?: string | null;
}

export type InsertUser = Omit<User, "id">;
export type InsertMember = Omit<Member, "id">;
export type InsertCourt = Omit<Court, "id">;
export type InsertBooking = Omit<Booking, "id">;
export type InsertPayment = Omit<Payment, "id">;
export type InsertClubSettings = Omit<ClubSettings, "id">;
export type InsertClubEvent = Omit<ClubEvent, "id">;
export type InsertTournament = Omit<Tournament, "id">;
export type InsertTournamentEntry = Omit<TournamentEntry, "id">;
export type InsertMonthlyMeeting = Omit<MonthlyMeeting, "id">;
export type InsertMeetingEntry = Omit<MeetingEntry, "id">;
