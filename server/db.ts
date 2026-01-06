import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import pg from "pg";
import * as schema from "@shared/schema";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });

// Create tables if they don't exist (safe for both dev and production)
export async function ensureTablesExist() {
  console.log("Ensuring database tables exist...");
  try {
    // Check if tables exist by querying one
    await db.execute(sql`SELECT 1 FROM members LIMIT 1`);
    console.log("Database tables already exist");
  } catch (error: any) {
    // If table doesn't exist, run schema creation
    if (error.code === '42P01') { // undefined_table
      console.log("Tables don't exist, creating schema...");
      await createTables();
      console.log("Database tables created successfully");
    } else {
      console.error("Database check error:", error);
      throw error;
    }
  }
}

async function createTables() {
  // Create all tables
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS members (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR NOT NULL,
      role VARCHAR DEFAULT '회원',
      phone VARCHAR,
      birth_year VARCHAR,
      points INTEGER DEFAULT 0,
      payment_method VARCHAR DEFAULT '자동이체',
      unpaid_amount INTEGER DEFAULT 0,
      status VARCHAR DEFAULT '납입중',
      meeting_group VARCHAR
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS payments (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      member_id VARCHAR NOT NULL,
      amount INTEGER NOT NULL,
      payment_date VARCHAR NOT NULL,
      payment_method VARCHAR,
      payment_type VARCHAR DEFAULT '회비',
      description VARCHAR,
      month VARCHAR,
      year VARCHAR
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS courts (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR NOT NULL,
      location VARCHAR,
      is_active BOOLEAN DEFAULT true,
      notes VARCHAR
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      court_id VARCHAR NOT NULL,
      member_id VARCHAR NOT NULL,
      booking_date VARCHAR NOT NULL,
      start_time VARCHAR NOT NULL,
      end_time VARCHAR NOT NULL,
      status VARCHAR DEFAULT '예약완료'
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS tournaments (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      name VARCHAR NOT NULL,
      tournament_date VARCHAR NOT NULL,
      description VARCHAR
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS tournament_entries (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      tournament_id VARCHAR NOT NULL,
      member_id VARCHAR NOT NULL,
      team VARCHAR,
      score INTEGER DEFAULT 0
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS monthly_meetings (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      year VARCHAR NOT NULL,
      month VARCHAR NOT NULL
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS meeting_entries (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      meeting_id VARCHAR NOT NULL,
      member_id VARCHAR NOT NULL,
      attended INTEGER DEFAULT 0,
      notes VARCHAR
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS club_settings (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      club_name VARCHAR DEFAULT '범서 테니스 클럽',
      monthly_fee INTEGER DEFAULT 30000,
      yearly_fee INTEGER DEFAULT 330000,
      admin_password VARCHAR DEFAULT '1111',
      contact_phone VARCHAR,
      address VARCHAR
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS club_events (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      title VARCHAR NOT NULL,
      event_date VARCHAR NOT NULL,
      description VARCHAR,
      event_type VARCHAR DEFAULT '일반'
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS users (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      username VARCHAR UNIQUE NOT NULL,
      password VARCHAR NOT NULL
    )
  `);
}
