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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private members: Map<string, Member>;
  private courts: Map<string, Court>;
  private bookings: Map<string, Booking>;
  private payments: Map<string, Payment>;
  private settings: ClubSettings | undefined;

  constructor() {
    this.users = new Map();
    this.members = new Map();
    this.courts = new Map();
    this.bookings = new Map();
    this.payments = new Map();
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
      { id: randomUUID(), name: "강성수", role: "회장", phone: "010-5514-2238", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "강옥구", role: "총무(남)1", phone: "010-4180-8934", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "강의숙", role: "회원", phone: "010-5510-2690", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "강현욱", role: "회원", phone: "010-4944-3676", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "공미희", role: "회원", phone: "010-5282-3033", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "구무진", role: "회원", phone: "010-4558-1892", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "권오윤", role: "회원", phone: "010-4558-1892", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "권재현", role: "회원", phone: "010-9305-0752", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "권철용", role: "회원", phone: "010-7767-3070", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
      { id: randomUUID(), name: "권혁우", role: "회원", phone: "010-2889-2796", birthYear: "1970", points: 0, paymentMethod: "자동이체", unpaidAmount: 360000, status: "납입중" },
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
}

export const storage = new MemStorage();
