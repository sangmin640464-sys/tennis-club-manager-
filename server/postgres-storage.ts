import { eq, and } from "drizzle-orm";
import { db } from "./db";
import {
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
} from "@shared/schema";
import type { IStorage } from "./storage";

export class PostgresStorage implements IStorage {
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
    return db.select().from(members);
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
    return db.select().from(courts);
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
    return db.select().from(bookings);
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
    return db.select().from(payments);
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
    return db.select().from(clubEvents);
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
    return db.select().from(tournaments);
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
    await this.deleteTournamentEntriesByTournament(id);
    const result = await db.delete(tournaments).where(eq(tournaments.id, id)).returning();
    return result.length > 0;
  }

  async getTournamentEntries(tournamentId: string): Promise<TournamentEntry[]> {
    return db.select().from(tournamentEntries).where(eq(tournamentEntries.tournamentId, tournamentId));
  }

  async getTournamentEntry(id: string): Promise<TournamentEntry | undefined> {
    const result = await db.select().from(tournamentEntries).where(eq(tournamentEntries.id, id));
    return result[0];
  }

  async createTournamentEntry(insertEntry: InsertTournamentEntry): Promise<TournamentEntry> {
    const result = await db.insert(tournamentEntries).values({
      ...insertEntry,
      division: insertEntry.division ?? "미지정",
      isLeader: insertEntry.isLeader ?? 0,
    }).returning();
    return result[0];
  }

  async updateTournamentEntry(id: string, insertEntry: InsertTournamentEntry): Promise<TournamentEntry | undefined> {
    const result = await db.update(tournamentEntries).set({
      ...insertEntry,
      division: insertEntry.division ?? "미지정",
      isLeader: insertEntry.isLeader ?? 0,
    }).where(eq(tournamentEntries.id, id)).returning();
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
    return db.select().from(monthlyMeetings);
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
    await this.deleteMeetingEntriesByMeeting(id);
    const result = await db.delete(monthlyMeetings).where(eq(monthlyMeetings.id, id)).returning();
    return result.length > 0;
  }

  async getMeetingEntries(meetingId: string): Promise<MeetingEntry[]> {
    return db.select().from(meetingEntries).where(eq(meetingEntries.meetingId, meetingId));
  }

  async getMeetingEntry(id: string): Promise<MeetingEntry | undefined> {
    const result = await db.select().from(meetingEntries).where(eq(meetingEntries.id, id));
    return result[0];
  }

  async createMeetingEntry(insertEntry: InsertMeetingEntry): Promise<MeetingEntry> {
    const result = await db.insert(meetingEntries).values({
      ...insertEntry,
      attended: insertEntry.attended ?? 1,
      notes: insertEntry.notes ?? null,
    }).returning();
    return result[0];
  }

  async updateMeetingEntry(id: string, insertEntry: InsertMeetingEntry): Promise<MeetingEntry | undefined> {
    const result = await db.update(meetingEntries).set({
      ...insertEntry,
      attended: insertEntry.attended ?? 1,
      notes: insertEntry.notes ?? null,
    }).where(eq(meetingEntries.id, id)).returning();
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

  async addMemberPoints(memberId: string, points: number): Promise<void> {
    const member = await this.getMember(memberId);
    if (member) {
      await db.update(members).set({ points: (member.points || 0) + points }).where(eq(members.id, memberId));
    }
  }

  async resetAllPoints(): Promise<void> {
    await db.update(members).set({ points: 0 });
  }
}
