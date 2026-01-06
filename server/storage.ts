import {
  type User,
  type InsertUser,
  type Member,
  type InsertMember,
  type Court,
  type InsertCourt,
  type Booking,
  type InsertBooking,
  type Payment,
  type InsertPayment,
  type ClubSettings,
  type InsertClubSettings,
  type ClubEvent,
  type InsertClubEvent,
  type Tournament,
  type InsertTournament,
  type TournamentEntry,
  type InsertTournamentEntry,
  type MonthlyMeeting,
  type InsertMonthlyMeeting,
  type MeetingEntry,
  type InsertMeetingEntry,
  type BackupData,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getMembers(): Promise<Member[]>;
  getMember(id: string): Promise<Member | undefined>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(id: string, member: InsertMember): Promise<Member | undefined>;
  deleteMember(id: string): Promise<boolean>;

  getCourts(): Promise<Court[]>;
  getCourt(id: string): Promise<Court | undefined>;
  createCourt(court: InsertCourt): Promise<Court>;
  updateCourt(id: string, court: InsertCourt): Promise<Court | undefined>;
  deleteCourt(id: string): Promise<boolean>;

  getBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, booking: InsertBooking): Promise<Booking | undefined>;
  deleteBooking(id: string): Promise<boolean>;

  getPayments(): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: InsertPayment): Promise<Payment | undefined>;
  deletePayment(id: string): Promise<boolean>;

  getSettings(): Promise<ClubSettings | undefined>;
  updateSettings(settings: InsertClubSettings): Promise<ClubSettings>;

  getClubEvents(): Promise<ClubEvent[]>;
  getClubEvent(id: string): Promise<ClubEvent | undefined>;
  createClubEvent(event: InsertClubEvent): Promise<ClubEvent>;
  updateClubEvent(id: string, event: InsertClubEvent): Promise<ClubEvent | undefined>;
  deleteClubEvent(id: string): Promise<boolean>;

  getTournaments(): Promise<Tournament[]>;
  getTournament(id: string): Promise<Tournament | undefined>;
  createTournament(tournament: InsertTournament): Promise<Tournament>;
  updateTournament(id: string, tournament: InsertTournament): Promise<Tournament | undefined>;
  deleteTournament(id: string): Promise<boolean>;

  getTournamentEntries(tournamentId: string): Promise<TournamentEntry[]>;
  getTournamentEntry(id: string): Promise<TournamentEntry | undefined>;
  createTournamentEntry(entry: InsertTournamentEntry): Promise<TournamentEntry>;
  updateTournamentEntry(id: string, entry: InsertTournamentEntry): Promise<TournamentEntry | undefined>;
  deleteTournamentEntry(id: string): Promise<boolean>;
  deleteTournamentEntriesByTournament(tournamentId: string): Promise<boolean>;

  getMonthlyMeetings(): Promise<MonthlyMeeting[]>;
  getMonthlyMeeting(id: string): Promise<MonthlyMeeting | undefined>;
  getMonthlyMeetingByYearMonth(year: string, month: string): Promise<MonthlyMeeting | undefined>;
  createMonthlyMeeting(meeting: InsertMonthlyMeeting): Promise<MonthlyMeeting>;
  deleteMonthlyMeeting(id: string): Promise<boolean>;

  getMeetingEntries(meetingId: string): Promise<MeetingEntry[]>;
  getMeetingEntry(id: string): Promise<MeetingEntry | undefined>;
  createMeetingEntry(entry: InsertMeetingEntry): Promise<MeetingEntry>;
  updateMeetingEntry(id: string, entry: InsertMeetingEntry): Promise<MeetingEntry | undefined>;
  deleteMeetingEntry(id: string): Promise<boolean>;
  deleteMeetingEntriesByMeeting(meetingId: string): Promise<boolean>;

  exportBackup(): Promise<BackupData>;
  importBackup(data: BackupData): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private members: Map<string, Member>;
  private courts: Map<string, Court>;
  private bookings: Map<string, Booking>;
  private payments: Map<string, Payment>;
  private settings: ClubSettings | undefined;
  private clubEvents: Map<string, ClubEvent>;
  private tournaments: Map<string, Tournament>;
  private tournamentEntries: Map<string, TournamentEntry>;
  private monthlyMeetings: Map<string, MonthlyMeeting>;
  private meetingEntries: Map<string, MeetingEntry>;

  constructor() {
    this.users = new Map();
    this.members = new Map();
    this.courts = new Map();
    this.bookings = new Map();
    this.payments = new Map();
    this.clubEvents = new Map();
    this.tournaments = new Map();
    this.tournamentEntries = new Map();
    this.monthlyMeetings = new Map();
    this.meetingEntries = new Map();
    this.initializeData();
  }

  private initializeData() {
    this.settings = {
      id: randomUUID(),
      clubName: "Tennis Club",
      address: "서울시 강남구 테헤란로 123",
      phone: "02-1234-5678",
      email: "info@tennisclub.kr",
      openingTime: "06:00",
      closingTime: "22:00",
    };

    const court1: Court = {
      id: randomUUID(),
      name: "Court A",
      type: "hard",
      status: "available",
      hourlyRate: 30000,
    };
    const court2: Court = {
      id: randomUUID(),
      name: "Court B",
      type: "hard",
      status: "available",
      hourlyRate: 30000,
    };
    const court3: Court = {
      id: randomUUID(),
      name: "Court C",
      type: "clay",
      status: "available",
      hourlyRate: 40000,
    };
    const court4: Court = {
      id: randomUUID(),
      name: "Court D",
      type: "indoor",
      status: "maintenance",
      hourlyRate: 50000,
    };
    this.courts.set(court1.id, court1);
    this.courts.set(court2.id, court2);
    this.courts.set(court3.id, court3);
    this.courts.set(court4.id, court4);

    const today = new Date().toISOString().split("T")[0];

    const memberData: Member[] = [
      // 1-45
      { id: randomUUID(), name: "강성수", role: "회장", phone: "010-5514-2228", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "강욱구", role: "총무", phone: "010-4180-8934", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "강의숙", role: "회원", phone: "010-5510-2690", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "강희웅", role: "회원", phone: "010-4944-3676", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "곽미희", role: "회원", phone: "010-5282-3035", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "구무진", role: "회원", phone: "010-4558-1892", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "권오원", role: "회원", phone: "010-4558-1892", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "권재현", role: "회원", phone: "010-9305-0752", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "권철웅", role: "회원", phone: "010-7767-3070", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "권희우", role: "회원", phone: "010-2889-2796", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김강열", role: "회원", phone: "010-4238-8353", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김도이", role: "회원", phone: "010-8775-8277", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김동욱A", role: "회원", phone: "010-5174-7990", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김동욱B", role: "회원", phone: "010-4640-0285", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김동하", role: "회원", phone: "010-2679-8327", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김명호", role: "회원", phone: "010-4753-9307", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김병관", role: "회원", phone: "010-6538-3833", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김상동", role: "회원", phone: "010-3985-3212", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김상록", role: "회원", phone: "010-8240-1385", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김성환", role: "회원", phone: "010-9027-1116", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김순목", role: "회원", phone: "010-9495-7275", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김세성", role: "회원", phone: "010-9214-8660", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김양수", role: "회원", phone: "010-6525-7522", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김영구", role: "회원", phone: "010-5778-0285", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김정호", role: "회원", phone: "010-5535-8705", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김철동", role: "회원", phone: "010-2031-5495", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김한수", role: "회원", phone: "010-9313-9927", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "김효철", role: "회원", phone: "010-8480-4575", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "남선화", role: "회원", phone: "010-2309-3330", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "노균택", role: "회원", phone: "010-3136-4831", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "문성국", role: "회원", phone: "010-2567-9837", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "문윤섭", role: "회원", phone: "010-3854-8525", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "문철환", role: "회원", phone: "010-3847-7219", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박경화", role: "회원", phone: "010-2458-4913", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박미아", role: "회원", phone: "010-8851-8705", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박미영", role: "회원", phone: "010-7553-2797", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박민주", role: "회원", phone: "010-8515-8872", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박성호", role: "회원", phone: "010-2691-0920", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박신용", role: "회원", phone: "010-5050-4039", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박수이", role: "회원", phone: "010-3366-0074", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박영일", role: "회원", phone: "010-6373-4147", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박원식", role: "회원", phone: "010-3850-3627", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박정란", role: "회원", phone: "010-8958-6684", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박정우", role: "회원", phone: "010-3847-9380", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박종인", role: "회원", phone: "010-8755-1036", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      // 46-90
      { id: randomUUID(), name: "박주철", role: "회원", phone: "010-6810-9747", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박진해", role: "회원", phone: "010-6287-0570", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박창근", role: "회원", phone: "010-3556-5093", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "박현태", role: "회원", phone: "010-4143-0970", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "백광만", role: "회원", phone: "010-4451-6454", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "서대희", role: "회원", phone: "010-3868-3510", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "서영구", role: "회원", phone: "010-9303-8922", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "서영호", role: "회원", phone: "010-8548-1088", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "서형수", role: "회원", phone: "010-2666-7120", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "손종인", role: "회원", phone: "010-2547-0719", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "성규탁", role: "회원", phone: "010-5485-9110", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "신명환", role: "회원", phone: "010-4581-4457", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "안경판", role: "회원", phone: "010-5259-2243", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "손헌락", role: "회원", phone: "010-2282-7326", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "손영란", role: "회원", phone: "010-5184-2690", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "손경철", role: "회원", phone: "010-2610-5242", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "송주복", role: "회원", phone: "010-3650-7305", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "안민식", role: "회원", phone: "010-3854-3757", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "안정식", role: "회원", phone: "010-3830-5560", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "안종열", role: "회원", phone: "010-7143-4569", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "안지훈", role: "회원", phone: "010-8514-6526", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "안태섭", role: "회원", phone: "010-3574-5005", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "양원철", role: "회원", phone: "010-3354-7275", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "엄경수", role: "회원", phone: "010-2241-3618", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "여현구", role: "회원", phone: "010-4296-6608", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "여호섭", role: "회원", phone: "010-8281-6767", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "오명철", role: "회원", phone: "010-6521-9007", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "유명동", role: "회원", phone: "010-6770-4484", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "육신용", role: "회원", phone: "010-6550-8973", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이남희", role: "회원", phone: "010-9901-7236", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이동준", role: "회원", phone: "010-4534-6349", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이동진", role: "회원", phone: "010-6247-8811", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이명보", role: "회원", phone: "010-3573-2789", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이상민", role: "회원", phone: "010-2925-4861", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이상훈", role: "회원", phone: "010-3564-8272", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이승환", role: "회원", phone: "010-2513-1305", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이용호", role: "회원", phone: "010-4584-1336", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이원식", role: "회원", phone: "010-8512-4013", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이윤자", role: "회원", phone: "010-8277-5937", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이재성", role: "회원", phone: "010-2785-9904", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이정렬", role: "회원", phone: "010-6283-2103", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이희철", role: "회원", phone: "010-6223-8247", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이치훈", role: "회원", phone: "010-4177-0435", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이태경", role: "회원", phone: "010-9275-2545", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이혜레나", role: "회원", phone: "010-2040-5233", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      // 91-135
      { id: randomUUID(), name: "이현문", role: "회원", phone: "010-4536-3140", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "이희숙", role: "회원", phone: "010-6698-3867", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "임훈", role: "회원", phone: "010-3922-9413", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "임세라", role: "회원", phone: "010-7722-2605", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "임경희", role: "회원", phone: "010-3844-1398", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "임현철", role: "회원", phone: "010-2564-1003", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "임호진", role: "회원", phone: "010-8501-8540", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "임호초", role: "회원", phone: "010-7469-4797", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "장기일", role: "회원", phone: "010-2343-1280", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "장승우", role: "회원", phone: "010-5545-3239", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "장철수", role: "회원", phone: "010-7166-0942", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "정동철", role: "회원", phone: "010-8986-1803", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "정명근", role: "회원", phone: "010-3835-9009", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "정성란", role: "회원", phone: "010-9594-2320", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "정신혜", role: "회원", phone: "010-6621-6865", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "정원호", role: "회원", phone: "010-3856-7935", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "정영주", role: "회원", phone: "010-6257-1208", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "조경우", role: "회원", phone: "010-6366-7008", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "조용래", role: "회원", phone: "010-5499-4820", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "조문배", role: "회원", phone: "010-3591-4958", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "진철봉", role: "회원", phone: "010-5511-5157", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "최명식", role: "회원", phone: "010-2863-2200", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "최희정", role: "회원", phone: "010-5289-9973", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "추산경", role: "회원", phone: "010-4805-6629", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "한혜우", role: "회원", phone: "010-2578-7236", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "허요수", role: "회원", phone: "010-5037-2715", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "홍신표", role: "회원", phone: "010-8543-6744", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "정석호", role: "회원", phone: "010-5758-5541", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
      { id: randomUUID(), name: "황재문", role: "회원", phone: "010-4587-7671", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 0, status: "납입중", meetingGroup: null },
    ];
    memberData.forEach(m => this.members.set(m.id, m));

    const member1 = memberData[0];
    const member2 = memberData[1];
    const member3 = memberData[2];

    const booking1: Booking = {
      id: randomUUID(),
      courtId: court1.id,
      memberId: member1.id,
      date: today,
      startTime: "09:00",
      endTime: "10:00",
      status: "confirmed",
    };
    const booking2: Booking = {
      id: randomUUID(),
      courtId: court2.id,
      memberId: member2.id,
      date: today,
      startTime: "14:00",
      endTime: "16:00",
      status: "confirmed",
    };
    const booking3: Booking = {
      id: randomUUID(),
      courtId: court3.id,
      memberId: member3.id,
      date: today,
      startTime: "18:00",
      endTime: "19:00",
      status: "confirmed",
    };
    this.bookings.set(booking1.id, booking1);
    this.bookings.set(booking2.id, booking2);
    this.bookings.set(booking3.id, booking3);

    const payment1: Payment = {
      id: randomUUID(),
      memberId: member1.id,
      amount: 500000,
      type: "membership",
      status: "paid",
      date: "2024-01-15",
      description: "프리미엄 연간 회원권",
    };
    const payment2: Payment = {
      id: randomUUID(),
      memberId: member2.id,
      amount: 1000000,
      type: "membership",
      status: "paid",
      date: "2024-03-01",
      description: "VIP 연간 회원권",
    };
    const payment3: Payment = {
      id: randomUUID(),
      memberId: member3.id,
      amount: 30000,
      type: "booking",
      status: "pending",
      date: today,
      description: "코트 예약료",
    };
    this.payments.set(payment1.id, payment1);
    this.payments.set(payment2.id, payment2);
    this.payments.set(payment3.id, payment3);

    const tournament1: Tournament = {
      id: randomUUID(),
      name: "울산광역시 협회장배",
      year: "2026",
      description: null,
    };
    this.tournaments.set(tournament1.id, tournament1);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getMembers(): Promise<Member[]> {
    return Array.from(this.members.values());
  }

  async getMember(id: string): Promise<Member | undefined> {
    return this.members.get(id);
  }

  async createMember(insertMember: InsertMember): Promise<Member> {
    const id = randomUUID();
    const member: Member = { ...insertMember, id };
    this.members.set(id, member);
    return member;
  }

  async updateMember(
    id: string,
    insertMember: InsertMember
  ): Promise<Member | undefined> {
    const existing = this.members.get(id);
    if (!existing) return undefined;
    const updated: Member = { ...insertMember, id };
    this.members.set(id, updated);
    return updated;
  }

  async deleteMember(id: string): Promise<boolean> {
    return this.members.delete(id);
  }

  async getCourts(): Promise<Court[]> {
    return Array.from(this.courts.values());
  }

  async getCourt(id: string): Promise<Court | undefined> {
    return this.courts.get(id);
  }

  async createCourt(insertCourt: InsertCourt): Promise<Court> {
    const id = randomUUID();
    const court: Court = { ...insertCourt, id };
    this.courts.set(id, court);
    return court;
  }

  async updateCourt(
    id: string,
    insertCourt: InsertCourt
  ): Promise<Court | undefined> {
    const existing = this.courts.get(id);
    if (!existing) return undefined;
    const updated: Court = { ...insertCourt, id };
    this.courts.set(id, updated);
    return updated;
  }

  async deleteCourt(id: string): Promise<boolean> {
    return this.courts.delete(id);
  }

  async getBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values());
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const booking: Booking = { ...insertBooking, id };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBooking(
    id: string,
    insertBooking: InsertBooking
  ): Promise<Booking | undefined> {
    const existing = this.bookings.get(id);
    if (!existing) return undefined;
    const updated: Booking = { ...insertBooking, id };
    this.bookings.set(id, updated);
    return updated;
  }

  async deleteBooking(id: string): Promise<boolean> {
    return this.bookings.delete(id);
  }

  async getPayments(): Promise<Payment[]> {
    return Array.from(this.payments.values());
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = { ...insertPayment, id };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(
    id: string,
    insertPayment: InsertPayment
  ): Promise<Payment | undefined> {
    const existing = this.payments.get(id);
    if (!existing) return undefined;
    const updated: Payment = { ...insertPayment, id };
    this.payments.set(id, updated);
    return updated;
  }

  async deletePayment(id: string): Promise<boolean> {
    return this.payments.delete(id);
  }

  async getSettings(): Promise<ClubSettings | undefined> {
    return this.settings;
  }

  async updateSettings(insertSettings: InsertClubSettings): Promise<ClubSettings> {
    const id = this.settings?.id || randomUUID();
    this.settings = { ...insertSettings, id };
    return this.settings;
  }

  async getClubEvents(): Promise<ClubEvent[]> {
    return Array.from(this.clubEvents.values());
  }

  async getClubEvent(id: string): Promise<ClubEvent | undefined> {
    return this.clubEvents.get(id);
  }

  async createClubEvent(insertEvent: InsertClubEvent): Promise<ClubEvent> {
    const id = randomUUID();
    const event: ClubEvent = { ...insertEvent, id };
    this.clubEvents.set(id, event);
    return event;
  }

  async updateClubEvent(
    id: string,
    insertEvent: InsertClubEvent
  ): Promise<ClubEvent | undefined> {
    const existing = this.clubEvents.get(id);
    if (!existing) return undefined;
    const updated: ClubEvent = { ...insertEvent, id };
    this.clubEvents.set(id, updated);
    return updated;
  }

  async deleteClubEvent(id: string): Promise<boolean> {
    return this.clubEvents.delete(id);
  }

  async getTournaments(): Promise<Tournament[]> {
    return Array.from(this.tournaments.values());
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    return this.tournaments.get(id);
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const id = randomUUID();
    const tournament: Tournament = {
      id,
      name: insertTournament.name,
      year: insertTournament.year,
      description: insertTournament.description ?? null,
    };
    this.tournaments.set(id, tournament);
    return tournament;
  }

  async updateTournament(
    id: string,
    insertTournament: InsertTournament
  ): Promise<Tournament | undefined> {
    const existing = this.tournaments.get(id);
    if (!existing) return undefined;
    const updated: Tournament = {
      id,
      name: insertTournament.name,
      year: insertTournament.year,
      description: insertTournament.description ?? null,
    };
    this.tournaments.set(id, updated);
    return updated;
  }

  async deleteTournament(id: string): Promise<boolean> {
    return this.tournaments.delete(id);
  }

  async getTournamentEntries(tournamentId: string): Promise<TournamentEntry[]> {
    return Array.from(this.tournamentEntries.values()).filter(
      (e) => e.tournamentId === tournamentId
    );
  }

  async getTournamentEntry(id: string): Promise<TournamentEntry | undefined> {
    return this.tournamentEntries.get(id);
  }

  async createTournamentEntry(insertEntry: InsertTournamentEntry): Promise<TournamentEntry> {
    const id = randomUUID();
    const entry: TournamentEntry = {
      id,
      tournamentId: insertEntry.tournamentId,
      memberId: insertEntry.memberId,
      division: insertEntry.division ?? "미지정",
      isLeader: insertEntry.isLeader ?? 0,
    };
    this.tournamentEntries.set(id, entry);
    return entry;
  }

  async updateTournamentEntry(
    id: string,
    insertEntry: InsertTournamentEntry
  ): Promise<TournamentEntry | undefined> {
    const existing = this.tournamentEntries.get(id);
    if (!existing) return undefined;
    const updated: TournamentEntry = {
      id,
      tournamentId: insertEntry.tournamentId,
      memberId: insertEntry.memberId,
      division: insertEntry.division ?? "미지정",
      isLeader: insertEntry.isLeader ?? 0,
    };
    this.tournamentEntries.set(id, updated);
    return updated;
  }

  async deleteTournamentEntry(id: string): Promise<boolean> {
    return this.tournamentEntries.delete(id);
  }

  async deleteTournamentEntriesByTournament(tournamentId: string): Promise<boolean> {
    const entries = await this.getTournamentEntries(tournamentId);
    entries.forEach((e) => this.tournamentEntries.delete(e.id));
    return true;
  }

  async getMonthlyMeetings(): Promise<MonthlyMeeting[]> {
    return Array.from(this.monthlyMeetings.values());
  }

  async getMonthlyMeeting(id: string): Promise<MonthlyMeeting | undefined> {
    return this.monthlyMeetings.get(id);
  }

  async getMonthlyMeetingByYearMonth(year: string, month: string): Promise<MonthlyMeeting | undefined> {
    return Array.from(this.monthlyMeetings.values()).find(
      (m) => m.year === year && m.month === month
    );
  }

  async createMonthlyMeeting(insertMeeting: InsertMonthlyMeeting): Promise<MonthlyMeeting> {
    const id = randomUUID();
    const meeting: MonthlyMeeting = {
      id,
      year: insertMeeting.year,
      month: insertMeeting.month,
    };
    this.monthlyMeetings.set(id, meeting);
    return meeting;
  }

  async deleteMonthlyMeeting(id: string): Promise<boolean> {
    return this.monthlyMeetings.delete(id);
  }

  async getMeetingEntries(meetingId: string): Promise<MeetingEntry[]> {
    return Array.from(this.meetingEntries.values()).filter(
      (e) => e.meetingId === meetingId
    );
  }

  async getMeetingEntry(id: string): Promise<MeetingEntry | undefined> {
    return this.meetingEntries.get(id);
  }

  async createMeetingEntry(insertEntry: InsertMeetingEntry): Promise<MeetingEntry> {
    const id = randomUUID();
    const entry: MeetingEntry = {
      id,
      meetingId: insertEntry.meetingId,
      memberId: insertEntry.memberId,
      attended: insertEntry.attended ?? 1,
      notes: insertEntry.notes ?? null,
    };
    this.meetingEntries.set(id, entry);
    return entry;
  }

  async updateMeetingEntry(
    id: string,
    insertEntry: InsertMeetingEntry
  ): Promise<MeetingEntry | undefined> {
    const existing = this.meetingEntries.get(id);
    if (!existing) return undefined;
    const updated: MeetingEntry = {
      id,
      meetingId: insertEntry.meetingId,
      memberId: insertEntry.memberId,
      attended: insertEntry.attended ?? 1,
      notes: insertEntry.notes ?? null,
    };
    this.meetingEntries.set(id, updated);
    return updated;
  }

  async deleteMeetingEntry(id: string): Promise<boolean> {
    return this.meetingEntries.delete(id);
  }

  async deleteMeetingEntriesByMeeting(meetingId: string): Promise<boolean> {
    const entries = await this.getMeetingEntries(meetingId);
    entries.forEach((e) => this.meetingEntries.delete(e.id));
    return true;
  }

  async exportBackup(): Promise<BackupData> {
    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      members: Array.from(this.members.values()),
      payments: Array.from(this.payments.values()),
      courts: Array.from(this.courts.values()),
      bookings: Array.from(this.bookings.values()),
      clubSettings: this.settings || null,
      tournaments: Array.from(this.tournaments.values()),
      tournamentEntries: Array.from(this.tournamentEntries.values()),
      monthlyMeetings: Array.from(this.monthlyMeetings.values()),
      meetingEntries: Array.from(this.meetingEntries.values()),
    };
  }

  async importBackup(data: BackupData): Promise<void> {
    this.members.clear();
    this.payments.clear();
    this.courts.clear();
    this.bookings.clear();
    this.tournaments.clear();
    this.tournamentEntries.clear();
    this.monthlyMeetings.clear();
    this.meetingEntries.clear();

    data.members.forEach((m) => this.members.set(m.id, m));
    data.payments.forEach((p) => this.payments.set(p.id, p));
    data.courts.forEach((c) => this.courts.set(c.id, c));
    data.bookings.forEach((b) => this.bookings.set(b.id, b));
    data.tournaments.forEach((t) => this.tournaments.set(t.id, t));
    data.tournamentEntries.forEach((e) => this.tournamentEntries.set(e.id, e));
    data.monthlyMeetings.forEach((m) => this.monthlyMeetings.set(m.id, m));
    data.meetingEntries.forEach((e) => this.meetingEntries.set(e.id, e));

    if (data.clubSettings) {
      this.settings = data.clubSettings;
    }
  }
}

export const storage = new MemStorage();
