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
    
    let memberCount = 0;
    let paymentCount = 0;
    let courtCount = 0;
    
    if (backupData.members?.length) {
      for (const m of backupData.members) {
        try {
          const { id, ...data } = m;
          await storage.createMember(data);
          memberCount++;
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
          paymentCount++;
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
          courtCount++;
        } catch (err) {
          console.error("Seed court error:", err);
        }
      }
    }

    console.log(`Seed complete: ${memberCount} members, ${paymentCount} payments, ${courtCount} courts`);
  } catch (error) {
    console.error("Seed error:", error);
  }
}
