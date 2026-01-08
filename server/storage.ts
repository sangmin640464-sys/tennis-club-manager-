import { db } from "./db";
import { randomUUID } from "crypto";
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

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const users = await db.users.select();
    return users.find(u => u.id === id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const users = await db.users.select();
    return users.find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id } as User;
    await db.users.insert(user);
    return user;
  }

  async getMembers(): Promise<Member[]> {
    return await db.members.select();
  }

  async getMember(id: string): Promise<Member | undefined> {
    const members = await db.members.select();
    return members.find(m => m.id === id);
  }

  async createMember(insertMember: InsertMember): Promise<Member> {
    const id = randomUUID();
    const member: Member = { ...insertMember, id } as Member;
    await db.members.insert(member);
    return member;
  }

  async updateMember(id: string, insertMember: InsertMember): Promise<Member | undefined> {
    const result = await db.members.update(id, insertMember);
    return result[0];
  }

  async deleteMember(id: string): Promise<boolean> {
    const result = await db.members.delete(id);
    return result.length > 0;
  }

  async getCourts(): Promise<Court[]> {
    return await db.courts.select();
  }

  async getCourt(id: string): Promise<Court | undefined> {
    const courts = await db.courts.select();
    return courts.find(c => c.id === id);
  }

  async createCourt(insertCourt: InsertCourt): Promise<Court> {
    const id = randomUUID();
    const court: Court = { ...insertCourt, id } as Court;
    await db.courts.insert(court);
    return court;
  }

  async updateCourt(id: string, insertCourt: InsertCourt): Promise<Court | undefined> {
    const result = await db.courts.update(id, insertCourt);
    return result[0];
  }

  async deleteCourt(id: string): Promise<boolean> {
    const result = await db.courts.delete(id);
    return result.length > 0;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.bookings.select();
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const bookings = await db.bookings.select();
    return bookings.find(b => b.id === id);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const booking: Booking = { ...insertBooking, id } as Booking;
    await db.bookings.insert(booking);
    return booking;
  }

  async updateBooking(id: string, insertBooking: InsertBooking): Promise<Booking | undefined> {
    const result = await db.bookings.update(id, insertBooking);
    return result[0];
  }

  async deleteBooking(id: string): Promise<boolean> {
    const result = await db.bookings.delete(id);
    return result.length > 0;
  }

  async getPayments(): Promise<Payment[]> {
    return await db.payments.select();
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const payments = await db.payments.select();
    return payments.find(p => p.id === id);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = { ...insertPayment, id } as Payment;
    await db.payments.insert(payment);
    return payment;
  }

  async updatePayment(id: string, insertPayment: InsertPayment): Promise<Payment | undefined> {
    const result = await db.payments.update(id, insertPayment);
    return result[0];
  }

  async deletePayment(id: string): Promise<boolean> {
    const result = await db.payments.delete(id);
    return result.length > 0;
  }

  async getSettings(): Promise<ClubSettings | undefined> {
    const settings = await db.clubSettings.select();
    return settings[0];
  }

  async updateSettings(insertSettings: InsertClubSettings): Promise<ClubSettings> {
    const existing = await this.getSettings();
    if (existing) {
      const result = await db.clubSettings.update(existing.id, insertSettings);
      return result[0] || existing;
    } else {
      const id = randomUUID();
      const settings: ClubSettings = { ...insertSettings, id } as ClubSettings;
      await db.clubSettings.insert(settings);
      return settings;
    }
  }

  async getClubEvents(): Promise<ClubEvent[]> {
    return await db.clubEvents.select();
  }

  async getClubEvent(id: string): Promise<ClubEvent | undefined> {
    const events = await db.clubEvents.select();
    return events.find(e => e.id === id);
  }

  async createClubEvent(insertEvent: InsertClubEvent): Promise<ClubEvent> {
    const id = randomUUID();
    const event: ClubEvent = { ...insertEvent, id } as ClubEvent;
    await db.clubEvents.insert(event);
    return event;
  }

  async updateClubEvent(id: string, insertEvent: InsertClubEvent): Promise<ClubEvent | undefined> {
    const result = await db.clubEvents.update(id, insertEvent);
    return result[0];
  }

  async deleteClubEvent(id: string): Promise<boolean> {
    const result = await db.clubEvents.delete(id);
    return result.length > 0;
  }

  async getTournaments(): Promise<Tournament[]> {
    return await db.tournaments.select();
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    const tournaments = await db.tournaments.select();
    return tournaments.find(t => t.id === id);
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const id = randomUUID();
    const tournament: Tournament = { ...insertTournament, id } as Tournament;
    await db.tournaments.insert(tournament);
    return tournament;
  }

  async updateTournament(id: string, insertTournament: InsertTournament): Promise<Tournament | undefined> {
    const result = await db.tournaments.update(id, insertTournament);
    return result[0];
  }

  async deleteTournament(id: string): Promise<boolean> {
    const result = await db.tournaments.delete(id);
    return result.length > 0;
  }

  async getTournamentEntries(tournamentId: string): Promise<TournamentEntry[]> {
    const entries = await db.tournamentEntries.select();
    return entries.filter(e => e.tournamentId === tournamentId);
  }

  async getTournamentEntry(id: string): Promise<TournamentEntry | undefined> {
    const entries = await db.tournamentEntries.select();
    return entries.find(e => e.id === id);
  }

  async createTournamentEntry(insertEntry: InsertTournamentEntry): Promise<TournamentEntry> {
    const id = randomUUID();
    const entry: TournamentEntry = { ...insertEntry, id } as TournamentEntry;
    await db.tournamentEntries.insert(entry);
    return entry;
  }

  async updateTournamentEntry(id: string, insertEntry: InsertTournamentEntry): Promise<TournamentEntry | undefined> {
    const result = await db.tournamentEntries.update(id, insertEntry);
    return result[0];
  }

  async deleteTournamentEntry(id: string): Promise<boolean> {
    const result = await db.tournamentEntries.delete(id);
    return result.length > 0;
  }

  async deleteTournamentEntriesByTournament(tournamentId: string): Promise<boolean> {
    const entries = await db.tournamentEntries.select();
    const filteredEntries = entries.filter(e => e.tournamentId === tournamentId);
    for (const entry of filteredEntries) {
      await db.tournamentEntries.delete(entry.id);
    }
    return true;
  }

  async getMonthlyMeetings(): Promise<MonthlyMeeting[]> {
    return await db.monthlyMeetings.select();
  }

  async getMonthlyMeeting(id: string): Promise<MonthlyMeeting | undefined> {
    const meetings = await db.monthlyMeetings.select();
    return meetings.find(m => m.id === id);
  }

  async getMonthlyMeetingByYearMonth(year: string, month: string): Promise<MonthlyMeeting | undefined> {
    const meetings = await db.monthlyMeetings.select();
    return meetings.find(m => m.year === year && m.month === month);
  }

  async createMonthlyMeeting(insertMeeting: InsertMonthlyMeeting): Promise<MonthlyMeeting> {
    const id = randomUUID();
    const meeting: MonthlyMeeting = { ...insertMeeting, id } as MonthlyMeeting;
    await db.monthlyMeetings.insert(meeting);
    return meeting;
  }

  async deleteMonthlyMeeting(id: string): Promise<boolean> {
    const result = await db.monthlyMeetings.delete(id);
    return result.length > 0;
  }

  async getMeetingEntries(meetingId: string): Promise<MeetingEntry[]> {
    const entries = await db.meetingEntries.select();
    return entries.filter(e => e.meetingId === meetingId);
  }

  async getMeetingEntry(id: string): Promise<MeetingEntry | undefined> {
    const entries = await db.meetingEntries.select();
    return entries.find(e => e.id === id);
  }

  async createMeetingEntry(insertEntry: InsertMeetingEntry): Promise<MeetingEntry> {
    const id = randomUUID();
    const entry: MeetingEntry = { ...insertEntry, id } as MeetingEntry;
    await db.meetingEntries.insert(entry);
    return entry;
  }

  async updateMeetingEntry(id: string, insertEntry: InsertMeetingEntry): Promise<MeetingEntry | undefined> {
    const result = await db.meetingEntries.update(id, insertEntry);
    return result[0];
  }

  async deleteMeetingEntry(id: string): Promise<boolean> {
    const result = await db.meetingEntries.delete(id);
    return result.length > 0;
  }

  async deleteMeetingEntriesByMeeting(meetingId: string): Promise<boolean> {
    const entries = await db.meetingEntries.select();
    const filteredEntries = entries.filter(e => e.meetingId === meetingId);
    for (const entry of filteredEntries) {
      await db.meetingEntries.delete(entry.id);
    }
    return true;
  }

  async exportBackup(): Promise<BackupData> {
    const membersData = await db.members.select();
    const paymentsData = await db.payments.select();
    const courtsData = await db.courts.select();
    const bookingsData = await db.bookings.select();
    const settingsData = await db.clubSettings.select();
    const tournamentsData = await db.tournaments.select();
    const entriesData = await db.tournamentEntries.select();
    const meetingsData = await db.monthlyMeetings.select();
    const meetingEntriesData = await db.meetingEntries.select();

    return {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      members: membersData,
      payments: paymentsData,
      courts: courtsData,
      bookings: bookingsData,
      clubSettings: settingsData[0] || null,
      tournaments: tournamentsData,
      tournamentEntries: entriesData,
      monthlyMeetings: meetingsData,
      meetingEntries: meetingEntriesData,
    };
  }

  async importBackup(data: BackupData): Promise<void> {
    // 모든 데이터 삭제
    const meetingEntries = await db.meetingEntries.select();
    for (const e of meetingEntries) {
      await db.meetingEntries.delete(e.id);
    }
    
    const monthlyMeetings = await db.monthlyMeetings.select();
    for (const m of monthlyMeetings) {
      await db.monthlyMeetings.delete(m.id);
    }
    
    const tournamentEntries = await db.tournamentEntries.select();
    for (const e of tournamentEntries) {
      await db.tournamentEntries.delete(e.id);
    }
    
    const tournaments = await db.tournaments.select();
    for (const t of tournaments) {
      await db.tournaments.delete(t.id);
    }
    
    const bookings = await db.bookings.select();
    for (const b of bookings) {
      await db.bookings.delete(b.id);
    }
    
    const payments = await db.payments.select();
    for (const p of payments) {
      await db.payments.delete(p.id);
    }
    
    const courts = await db.courts.select();
    for (const c of courts) {
      await db.courts.delete(c.id);
    }
    
    const members = await db.members.select();
    for (const m of members) {
      await db.members.delete(m.id);
    }
    
    const clubSettings = await db.clubSettings.select();
    for (const s of clubSettings) {
      await db.clubSettings.delete(s.id);
    }

    // 새 데이터 삽입
    if (data.members.length > 0) {
      for (const m of data.members) {
        await db.members.insert(m);
      }
    }
    if (data.payments.length > 0) {
      for (const p of data.payments) {
        await db.payments.insert(p);
      }
    }
    if (data.courts.length > 0) {
      for (const c of data.courts) {
        await db.courts.insert(c);
      }
    }
    if (data.bookings.length > 0) {
      for (const b of data.bookings) {
        await db.bookings.insert(b);
      }
    }
    if (data.clubSettings) {
      await db.clubSettings.insert(data.clubSettings);
    }
    if (data.tournaments.length > 0) {
      for (const t of data.tournaments) {
        await db.tournaments.insert(t);
      }
    }
    if (data.tournamentEntries.length > 0) {
      for (const e of data.tournamentEntries) {
        await db.tournamentEntries.insert(e);
      }
    }
    if (data.monthlyMeetings.length > 0) {
      for (const m of data.monthlyMeetings) {
        await db.monthlyMeetings.insert(m);
      }
    }
    if (data.meetingEntries.length > 0) {
      for (const e of data.meetingEntries) {
        await db.meetingEntries.insert(e);
      }
    }
  }
}

export const storage = new DatabaseStorage();
