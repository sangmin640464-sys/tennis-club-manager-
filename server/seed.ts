import { storage } from "./storage";
import * as fs from "fs";
import * as path from "path";

export async function seedIfEmpty() {
  try {
    const existingMembers = await storage.getMembers();
    
    if (existingMembers.length > 0) {
      console.log(`Database already has ${existingMembers.length} members, skipping seed.`);
      return;
    }

    const backupPath = path.join(process.cwd(), "backup_data.json");
    
    if (!fs.existsSync(backupPath)) {
      console.log("No backup_data.json found, skipping seed.");
      return;
    }

    console.log("Database is empty, seeding from backup_data.json...");
    
    const backupData = JSON.parse(fs.readFileSync(backupPath, "utf-8"));
    
    const counts = {
      members: 0,
      payments: 0,
      courts: 0,
      bookings: 0,
      tournaments: 0,
      monthlyMeetings: 0,
    };
    
    if (backupData.members?.length) {
      for (const m of backupData.members) {
        try {
          const { id, ...data } = m;
          await storage.createMember(data);
          counts.members++;
        } catch (err) {
          console.error(`Seed member error (${m.name}):`, err);
        }
      }
    }

    if (backupData.payments?.length) {
      for (const p of backupData.payments) {
        try {
          const { id, ...data } = p;
          await storage.createPayment(data);
          counts.payments++;
        } catch (err) {
          console.error("Seed payment error:", err);
        }
      }
    }

    if (backupData.courts?.length) {
      for (const c of backupData.courts) {
        try {
          const { id, ...data } = c;
          await storage.createCourt(data);
          counts.courts++;
        } catch (err) {
          console.error("Seed court error:", err);
        }
      }
    }

    if (backupData.bookings?.length) {
      for (const b of backupData.bookings) {
        try {
          const { id, ...data } = b;
          await storage.createBooking(data);
          counts.bookings++;
        } catch (err) {
          console.error("Seed booking error:", err);
        }
      }
    }

    if (backupData.tournaments?.length) {
      for (const t of backupData.tournaments) {
        try {
          const { id, ...data } = t;
          await storage.createTournament(data);
          counts.tournaments++;
        } catch (err) {
          console.error("Seed tournament error:", err);
        }
      }
    }

    if (backupData.monthlyMeetings?.length) {
      for (const m of backupData.monthlyMeetings) {
        try {
          const { id, ...data } = m;
          await storage.createMonthlyMeeting(data);
          counts.monthlyMeetings++;
        } catch (err) {
          console.error("Seed monthly meeting error:", err);
        }
      }
    }

    if (backupData.settings) {
      try {
        const { id, ...data } = backupData.settings;
        await storage.updateSettings(data);
        console.log("Settings restored");
      } catch (err) {
        console.error("Seed settings error:", err);
      }
    }

    console.log(`Seed complete: ${counts.members} members, ${counts.payments} payments, ${counts.courts} courts, ${counts.bookings} bookings, ${counts.tournaments} tournaments, ${counts.monthlyMeetings} monthly meetings`);
  } catch (error) {
    console.error("Seed error:", error);
  }
}
