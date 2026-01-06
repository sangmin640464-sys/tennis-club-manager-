import { eq, and } from "drizzle-orm";
import { db } from "./db";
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
  users,
  members,
  courts,
  bookings,
  payments,
  clubSettings,
  clubEvents,
  tournaments,
  tournamentEntries,
  monthlyMeetings,
  meetingEntries,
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
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getMembers(): Promise<Member[]> {
    return await db.select().from(members);
  }

  async getMember(id: string): Promise<Member | undefined> {
    const result = await db.select().from(members).where(eq(members.id, id));
    return result[0];
  }

  async createMember(insertMember: InsertMember): Promise<Member> {
    const result = await db.insert(members).values(insertMember).returning();
    return result[0];
  }

  async updateMember(id: string, insertMember: InsertMember): Promise<Member | undefined> {
    const result = await db.update(members).set(insertMember).where(eq(members.id, id)).returning();
    return result[0];
  }

  async deleteMember(id: string): Promise<boolean> {
    const result = await db.delete(members).where(eq(members.id, id)).returning();
    return result.length > 0;
  }

  async getCourts(): Promise<Court[]> {
    return await db.select().from(courts);
  }

  async getCourt(id: string): Promise<Court | undefined> {
    const result = await db.select().from(courts).where(eq(courts.id, id));
    return result[0];
  }

  async createCourt(insertCourt: InsertCourt): Promise<Court> {
    const result = await db.insert(courts).values(insertCourt).returning();
    return result[0];
  }

  async updateCourt(id: string, insertCourt: InsertCourt): Promise<Court | undefined> {
    const result = await db.update(courts).set(insertCourt).where(eq(courts.id, id)).returning();
    return result[0];
  }

  async deleteCourt(id: string): Promise<boolean> {
    const result = await db.delete(courts).where(eq(courts.id, id)).returning();
    return result.length > 0;
  }

  async getBookings(): Promise<Booking[]> {
    return await db.select().from(bookings);
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const result = await db.select().from(bookings).where(eq(bookings.id, id));
    return result[0];
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const result = await db.insert(bookings).values(insertBooking).returning();
    return result[0];
  }

  async updateBooking(id: string, insertBooking: InsertBooking): Promise<Booking | undefined> {
    const result = await db.update(bookings).set(insertBooking).where(eq(bookings.id, id)).returning();
    return result[0];
  }

  async deleteBooking(id: string): Promise<boolean> {
    const result = await db.delete(bookings).where(eq(bookings.id, id)).returning();
    return result.length > 0;
  }

  async getPayments(): Promise<Payment[]> {
    return await db.select().from(payments);
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    const result = await db.select().from(payments).where(eq(payments.id, id));
    return result[0];
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const result = await db.insert(payments).values(insertPayment).returning();
    return result[0];
  }

  async updatePayment(id: string, insertPayment: InsertPayment): Promise<Payment | undefined> {
    const result = await db.update(payments).set(insertPayment).where(eq(payments.id, id)).returning();
    return result[0];
  }

  async deletePayment(id: string): Promise<boolean> {
    const result = await db.delete(payments).where(eq(payments.id, id)).returning();
    return result.length > 0;
  }

  async getSettings(): Promise<ClubSettings | undefined> {
    const result = await db.select().from(clubSettings);
    return result[0];
  }

  async updateSettings(insertSettings: InsertClubSettings): Promise<ClubSettings> {
    const existing = await this.getSettings();
    if (existing) {
      const result = await db.update(clubSettings).set(insertSettings).where(eq(clubSettings.id, existing.id)).returning();
      return result[0];
    } else {
      const result = await db.insert(clubSettings).values(insertSettings).returning();
      return result[0];
    }
  }

  async getClubEvents(): Promise<ClubEvent[]> {
    return await db.select().from(clubEvents);
  }

  async getClubEvent(id: string): Promise<ClubEvent | undefined> {
    const result = await db.select().from(clubEvents).where(eq(clubEvents.id, id));
    return result[0];
  }

  async createClubEvent(insertEvent: InsertClubEvent): Promise<ClubEvent> {
    const result = await db.insert(clubEvents).values(insertEvent).returning();
    return result[0];
  }

  async updateClubEvent(id: string, insertEvent: InsertClubEvent): Promise<ClubEvent | undefined> {
    const result = await db.update(clubEvents).set(insertEvent).where(eq(clubEvents.id, id)).returning();
    return result[0];
  }

  async deleteClubEvent(id: string): Promise<boolean> {
    const result = await db.delete(clubEvents).where(eq(clubEvents.id, id)).returning();
    return result.length > 0;
  }

  async getTournaments(): Promise<Tournament[]> {
    return await db.select().from(tournaments);
  }

  async getTournament(id: string): Promise<Tournament | undefined> {
    const result = await db.select().from(tournaments).where(eq(tournaments.id, id));
    return result[0];
  }

  async createTournament(insertTournament: InsertTournament): Promise<Tournament> {
    const result = await db.insert(tournaments).values(insertTournament).returning();
    return result[0];
  }

  async updateTournament(id: string, insertTournament: InsertTournament): Promise<Tournament | undefined> {
    const result = await db.update(tournaments).set(insertTournament).where(eq(tournaments.id, id)).returning();
    return result[0];
  }

  async deleteTournament(id: string): Promise<boolean> {
    const result = await db.delete(tournaments).where(eq(tournaments.id, id)).returning();
    return result.length > 0;
  }

  async getTournamentEntries(tournamentId: string): Promise<TournamentEntry[]> {
    return await db.select().from(tournamentEntries).where(eq(tournamentEntries.tournamentId, tournamentId));
  }

  async getTournamentEntry(id: string): Promise<TournamentEntry | undefined> {
    const result = await db.select().from(tournamentEntries).where(eq(tournamentEntries.id, id));
    return result[0];
  }

  async createTournamentEntry(insertEntry: InsertTournamentEntry): Promise<TournamentEntry> {
    const result = await db.insert(tournamentEntries).values(insertEntry).returning();
    return result[0];
  }

  async updateTournamentEntry(id: string, insertEntry: InsertTournamentEntry): Promise<TournamentEntry | undefined> {
    const result = await db.update(tournamentEntries).set(insertEntry).where(eq(tournamentEntries.id, id)).returning();
    return result[0];
  }

  async deleteTournamentEntry(id: string): Promise<boolean> {
    const result = await db.delete(tournamentEntries).where(eq(tournamentEntries.id, id)).returning();
    return result.length > 0;
  }

  async deleteTournamentEntriesByTournament(tournamentId: string): Promise<boolean> {
    await db.delete(tournamentEntries).where(eq(tournamentEntries.tournamentId, tournamentId));
    return true;
  }

  async getMonthlyMeetings(): Promise<MonthlyMeeting[]> {
    return await db.select().from(monthlyMeetings);
  }

  async getMonthlyMeeting(id: string): Promise<MonthlyMeeting | undefined> {
    const result = await db.select().from(monthlyMeetings).where(eq(monthlyMeetings.id, id));
    return result[0];
  }

  async getMonthlyMeetingByYearMonth(year: string, month: string): Promise<MonthlyMeeting | undefined> {
    const result = await db.select().from(monthlyMeetings).where(
      and(eq(monthlyMeetings.year, year), eq(monthlyMeetings.month, month))
    );
    return result[0];
  }

  async createMonthlyMeeting(insertMeeting: InsertMonthlyMeeting): Promise<MonthlyMeeting> {
    const result = await db.insert(monthlyMeetings).values(insertMeeting).returning();
    return result[0];
  }

  async deleteMonthlyMeeting(id: string): Promise<boolean> {
    const result = await db.delete(monthlyMeetings).where(eq(monthlyMeetings.id, id)).returning();
    return result.length > 0;
  }

  async getMeetingEntries(meetingId: string): Promise<MeetingEntry[]> {
    return await db.select().from(meetingEntries).where(eq(meetingEntries.meetingId, meetingId));
  }

  async getMeetingEntry(id: string): Promise<MeetingEntry | undefined> {
    const result = await db.select().from(meetingEntries).where(eq(meetingEntries.id, id));
    return result[0];
  }

  async createMeetingEntry(insertEntry: InsertMeetingEntry): Promise<MeetingEntry> {
    const result = await db.insert(meetingEntries).values(insertEntry).returning();
    return result[0];
  }

  async updateMeetingEntry(id: string, insertEntry: InsertMeetingEntry): Promise<MeetingEntry | undefined> {
    const result = await db.update(meetingEntries).set(insertEntry).where(eq(meetingEntries.id, id)).returning();
    return result[0];
  }

  async deleteMeetingEntry(id: string): Promise<boolean> {
    const result = await db.delete(meetingEntries).where(eq(meetingEntries.id, id)).returning();
    return result.length > 0;
  }

  async deleteMeetingEntriesByMeeting(meetingId: string): Promise<boolean> {
    await db.delete(meetingEntries).where(eq(meetingEntries.meetingId, meetingId));
    return true;
  }

  async exportBackup(): Promise<BackupData> {
    const [
      membersData,
      paymentsData,
      courtsData,
      bookingsData,
      settingsData,
      tournamentsData,
      entriesData,
      meetingsData,
      meetingEntriesData,
    ] = await Promise.all([
      db.select().from(members),
      db.select().from(payments),
      db.select().from(courts),
      db.select().from(bookings),
      db.select().from(clubSettings),
      db.select().from(tournaments),
      db.select().from(tournamentEntries),
      db.select().from(monthlyMeetings),
      db.select().from(meetingEntries),
    ]);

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
    await db.transaction(async (tx) => {
      await tx.delete(meetingEntries);
      await tx.delete(monthlyMeetings);
      await tx.delete(tournamentEntries);
      await tx.delete(tournaments);
      await tx.delete(bookings);
      await tx.delete(payments);
      await tx.delete(courts);
      await tx.delete(members);
      await tx.delete(clubSettings);

      if (data.members.length > 0) {
        await tx.insert(members).values(data.members);
      }
      if (data.payments.length > 0) {
        await tx.insert(payments).values(data.payments);
      }
      if (data.courts.length > 0) {
        await tx.insert(courts).values(data.courts);
      }
      if (data.bookings.length > 0) {
        await tx.insert(bookings).values(data.bookings);
      }
      if (data.clubSettings) {
        await tx.insert(clubSettings).values(data.clubSettings);
      }
      if (data.tournaments.length > 0) {
        await tx.insert(tournaments).values(data.tournaments);
      }
      if (data.tournamentEntries.length > 0) {
        await tx.insert(tournamentEntries).values(data.tournamentEntries);
      }
      if (data.monthlyMeetings.length > 0) {
        await tx.insert(monthlyMeetings).values(data.monthlyMeetings);
      }
      if (data.meetingEntries.length > 0) {
        await tx.insert(meetingEntries).values(data.meetingEntries);
      }
    });
  }
}

export const storage = new DatabaseStorage();
