import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Members table
export const members = pgTable("members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull().default("회원"), // 회장, 부회장, 총무(남)1, 총무(여)1, 회원
  phone: text("phone").notNull(),
  birthYear: text("birth_year").notNull(),
  points: integer("points").notNull().default(0),
  paymentMethod: text("payment_method").notNull().default("자동이체"), // 1년완납, 자동이체, 미정, 지원
  unpaidAmount: integer("unpaid_amount").notNull().default(0),
  status: text("status").notNull().default("납입중"), // 납입중, 1년 완납(33만원), 1년 완납(55만원), 1년 완납(부부), 1년 완납(지원)
  meetingGroup: text("meeting_group"), // A, B, C, D, E - permanent group assignment for monthly meetings
});

export const insertMemberSchema = createInsertSchema(members).omit({ id: true });
export type InsertMember = z.infer<typeof insertMemberSchema>;
export type Member = typeof members.$inferSelect;

// Courts table
export const courts = pgTable("courts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'indoor', 'outdoor', 'clay', 'hard'
  status: text("status").notNull().default("available"), // 'available', 'maintenance'
  hourlyRate: integer("hourly_rate").notNull(),
});

export const insertCourtSchema = createInsertSchema(courts).omit({ id: true });
export type InsertCourt = z.infer<typeof insertCourtSchema>;
export type Court = typeof courts.$inferSelect;

// Bookings table
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courtId: varchar("court_id").notNull(),
  memberId: varchar("member_id").notNull(),
  date: text("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  status: text("status").notNull().default("confirmed"), // 'confirmed', 'cancelled', 'completed'
});

export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

// Payments table
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  memberId: varchar("member_id"),
  amount: integer("amount").notNull(),
  flow: text("flow").notNull().default("income"), // 'income', 'expense'
  category: text("category").notNull().default("월회비"), // 월회비, 행사비, 운영비, 기타수입, 기타지출
  type: text("type").notNull().default("membership"), // 'membership', 'booking', 'other'
  status: text("status").notNull().default("paid"), // 'paid', 'pending', 'overdue'
  date: text("date").notNull(),
  description: text("description"),
});

export const insertPaymentSchema = createInsertSchema(payments).omit({ id: true });
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;

// Club settings
export const clubSettings = pgTable("club_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clubName: text("club_name").notNull(),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  openingTime: text("opening_time").notNull().default("06:00"),
  closingTime: text("closing_time").notNull().default("22:00"),
});

export const insertClubSettingsSchema = createInsertSchema(clubSettings).omit({ id: true });
export type InsertClubSettings = z.infer<typeof insertClubSettingsSchema>;
export type ClubSettings = typeof clubSettings.$inferSelect;

// Club events/schedules
export const clubEvents = pgTable("club_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  date: text("date").notNull(),
  time: text("time"),
  description: text("description"),
});

export const insertClubEventSchema = createInsertSchema(clubEvents).omit({ id: true });
export type InsertClubEvent = z.infer<typeof insertClubEventSchema>;
export type ClubEvent = typeof clubEvents.$inferSelect;

// Tournaments table
export const tournaments = pgTable("tournaments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  year: text("year").notNull(),
  description: text("description"),
});

export const insertTournamentSchema = createInsertSchema(tournaments).omit({ id: true });
export type InsertTournament = z.infer<typeof insertTournamentSchema>;
export type Tournament = typeof tournaments.$inferSelect;

// Tournament entries (player assignments to tournaments/divisions)
export const tournamentEntries = pgTable("tournament_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tournamentId: varchar("tournament_id").notNull(),
  memberId: varchar("member_id").notNull(),
  division: text("division").notNull().default("미지정"), // 왕중왕부, 금배1, 금배2, 은배1, 은배2, 동배1-4, 여자금배, 여자은배, 테린이1, 테린이2
  isLeader: integer("is_leader").notNull().default(0), // 0 = false, 1 = true
});

export const insertTournamentEntrySchema = createInsertSchema(tournamentEntries).omit({ id: true });
export type InsertTournamentEntry = z.infer<typeof insertTournamentEntrySchema>;
export type TournamentEntry = typeof tournamentEntries.$inferSelect;

// Division constants for UI
export const DIVISIONS = [
  "왕중왕부", "금배1", "금배2", "은배1", "은배2",
  "동배1", "동배2", "동배3", "동배4",
  "여자금배", "여자은배", "테린이1", "테린이2", "미지정"
] as const;

// Monthly meetings table
export const monthlyMeetings = pgTable("monthly_meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  year: text("year").notNull(),
  month: text("month").notNull(),
});

export const insertMonthlyMeetingSchema = createInsertSchema(monthlyMeetings).omit({ id: true });
export type InsertMonthlyMeeting = z.infer<typeof insertMonthlyMeetingSchema>;
export type MonthlyMeeting = typeof monthlyMeetings.$inferSelect;

// Monthly meeting entries (attendance records for each meeting)
export const meetingEntries = pgTable("meeting_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  meetingId: varchar("meeting_id").notNull(),
  memberId: varchar("member_id").notNull(),
  attended: integer("attended").notNull().default(1), // 0 = false, 1 = true (default participating)
  notes: text("notes"),
});

export const insertMeetingEntrySchema = createInsertSchema(meetingEntries).omit({ id: true });
export type InsertMeetingEntry = z.infer<typeof insertMeetingEntrySchema>;
export type MeetingEntry = typeof meetingEntries.$inferSelect;

// Group constants for monthly meetings
export const MEETING_GROUPS = ["A", "B", "C", "D", "E"] as const;

// Backup data type for export/import
export interface BackupData {
  version: string;
  exportedAt: string;
  members: Member[];
  payments: Payment[];
  courts: Court[];
  bookings: Booking[];
  clubSettings: ClubSettings | null;
  tournaments: Tournament[];
  tournamentEntries: TournamentEntry[];
  monthlyMeetings: MonthlyMeeting[];
  meetingEntries: MeetingEntry[];
}
