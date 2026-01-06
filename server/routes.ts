import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertMemberSchema,
  insertCourtSchema,
  insertBookingSchema,
  insertPaymentSchema,
  insertClubSettingsSchema,
  insertClubEventSchema,
  insertTournamentSchema,
  insertTournamentEntrySchema,
  insertMonthlyMeetingSchema,
  insertMeetingEntrySchema,
} from "@shared/schema";
import { parseReceiptImage, parsePaymentText } from "./ai-parser";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/members", async (req, res) => {
    try {
      const members = await storage.getMembers();
      res.json(members);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch members" });
    }
  });

  app.get("/api/members/:id", async (req, res) => {
    try {
      const member = await storage.getMember(req.params.id);
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }
      res.json(member);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch member" });
    }
  });

  app.post("/api/members", async (req, res) => {
    try {
      const result = insertMemberSchema.safeParse(req.body);
      if (!result.success) {
        console.error("Member validation error:", result.error.errors);
        return res.status(400).json({ error: result.error.errors });
      }
      const member = await storage.createMember(result.data);
      res.status(201).json(member);
    } catch (error) {
      console.error("Member creation error:", error);
      res.status(500).json({ error: "Failed to create member", details: String(error) });
    }
  });

  app.patch("/api/members/:id", async (req, res) => {
    try {
      const result = insertMemberSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const member = await storage.updateMember(req.params.id, result.data);
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }
      res.json(member);
    } catch (error) {
      res.status(500).json({ error: "Failed to update member" });
    }
  });

  app.delete("/api/members/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteMember(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Member not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete member" });
    }
  });

  app.post("/api/members/import-csv", async (req, res) => {
    try {
      const { csvData } = req.body;
      if (!csvData || typeof csvData !== "string") {
        return res.status(400).json({ error: "CSV data is required" });
      }

      const lines = csvData.split("\n").filter(line => line.trim());
      if (lines.length < 2) {
        return res.status(400).json({ error: "CSV must have header and at least one data row" });
      }

      const header = lines[0].split(",").map(h => h.trim().toLowerCase());
      const nameIdx = header.findIndex(h => h.includes("이름") || h.includes("name"));
      const phoneIdx = header.findIndex(h => h.includes("전화") || h.includes("연락") || h.includes("phone"));
      const roleIdx = header.findIndex(h => h.includes("직책") || h.includes("role"));
      const birthYearIdx = header.findIndex(h => h.includes("출생") || h.includes("생년") || h.includes("birth"));
      const paymentMethodIdx = header.findIndex(h => h.includes("납부") || h.includes("payment"));
      const statusIdx = header.findIndex(h => h.includes("상태") || h.includes("status"));
      const unpaidIdx = header.findIndex(h => h.includes("미납") || h.includes("unpaid"));
      const pointsIdx = header.findIndex(h => h.includes("포인트") || h.includes("point"));
      const meetingGroupIdx = header.findIndex(h => h.includes("모임") || h.includes("그룹") || h.includes("group"));

      if (nameIdx === -1) {
        return res.status(400).json({ error: "CSV must have '이름' or 'name' column" });
      }

      const existingMembers = await storage.getMembers();
      const existingMap = new Map<string, typeof existingMembers[0]>();
      existingMembers.forEach(m => {
        existingMap.set(`${m.name}-${m.phone}`, m);
      });

      let created = 0;
      let updated = 0;
      let errors: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map(v => v.trim());
        const name = values[nameIdx] || "";
        if (!name) continue;

        const phone = phoneIdx !== -1 ? values[phoneIdx] || "010-0000-0000" : "010-0000-0000";
        const role = roleIdx !== -1 ? values[roleIdx] || "회원" : "회원";
        const birthYear = birthYearIdx !== -1 ? values[birthYearIdx] || "1970" : "1970";
        const paymentMethod = paymentMethodIdx !== -1 ? values[paymentMethodIdx] || "자동이체" : "자동이체";
        const status = statusIdx !== -1 ? values[statusIdx] || "납입중" : "납입중";
        const unpaidAmount = unpaidIdx !== -1 ? parseInt(values[unpaidIdx]) || 0 : 0;
        const points = pointsIdx !== -1 ? parseInt(values[pointsIdx]) || 0 : 0;
        const meetingGroup = meetingGroupIdx !== -1 ? values[meetingGroupIdx] || null : null;

        const memberData = {
          name,
          phone,
          role,
          birthYear,
          paymentMethod,
          status,
          unpaidAmount,
          points,
          meetingGroup,
        };

        try {
          const existingKey = `${name}-${phone}`;
          const existing = existingMap.get(existingKey);

          if (existing) {
            await storage.updateMember(existing.id, memberData);
            updated++;
          } else {
            await storage.createMember(memberData);
            created++;
          }
        } catch (err) {
          errors.push(`Row ${i + 1}: ${name} - ${err}`);
        }
      }

      res.json({
        success: true,
        created,
        updated,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error) {
      console.error("CSV import error:", error);
      res.status(500).json({ error: "Failed to import CSV" });
    }
  });

  app.get("/api/courts", async (req, res) => {
    try {
      const courts = await storage.getCourts();
      res.json(courts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch courts" });
    }
  });

  app.get("/api/courts/:id", async (req, res) => {
    try {
      const court = await storage.getCourt(req.params.id);
      if (!court) {
        return res.status(404).json({ error: "Court not found" });
      }
      res.json(court);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch court" });
    }
  });

  app.post("/api/courts", async (req, res) => {
    try {
      const result = insertCourtSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const court = await storage.createCourt(result.data);
      res.status(201).json(court);
    } catch (error) {
      res.status(500).json({ error: "Failed to create court" });
    }
  });

  app.patch("/api/courts/:id", async (req, res) => {
    try {
      const result = insertCourtSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const court = await storage.updateCourt(req.params.id, result.data);
      if (!court) {
        return res.status(404).json({ error: "Court not found" });
      }
      res.json(court);
    } catch (error) {
      res.status(500).json({ error: "Failed to update court" });
    }
  });

  app.delete("/api/courts/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCourt(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Court not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete court" });
    }
  });

  app.get("/api/bookings", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.get("/api/bookings/:id", async (req, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch booking" });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      const result = insertBookingSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const booking = await storage.createBooking(result.data);
      res.status(201).json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to create booking" });
    }
  });

  app.patch("/api/bookings/:id", async (req, res) => {
    try {
      const result = insertBookingSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const booking = await storage.updateBooking(req.params.id, result.data);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to update booking" });
    }
  });

  app.delete("/api/bookings/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteBooking(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete booking" });
    }
  });

  app.get("/api/payments", async (req, res) => {
    try {
      const payments = await storage.getPayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payments" });
    }
  });

  app.get("/api/payments/:id", async (req, res) => {
    try {
      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch payment" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const result = insertPaymentSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const payment = await storage.createPayment(result.data);
      res.status(201).json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to create payment" });
    }
  });

  app.patch("/api/payments/:id", async (req, res) => {
    try {
      const result = insertPaymentSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const payment = await storage.updatePayment(req.params.id, result.data);
      if (!payment) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update payment" });
    }
  });

  app.delete("/api/payments/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePayment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Payment not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete payment" });
    }
  });

  app.post("/api/admin/batch-save", async (req, res) => {
    try {
      const { memberUpdates } = req.body;
      const results: { success: boolean; id: string; error?: string }[] = [];

      if (memberUpdates && Array.isArray(memberUpdates)) {
        for (const update of memberUpdates) {
          try {
            const member = await storage.getMember(update.id);
            if (member) {
              const updatedData = { ...member, ...update.data };
              delete updatedData.id;
              const validation = insertMemberSchema.safeParse(updatedData);
              if (!validation.success) {
                results.push({ success: false, id: update.id, error: "Validation failed" });
                continue;
              }
              await storage.updateMember(update.id, validation.data);
              results.push({ success: true, id: update.id });
            } else {
              results.push({ success: false, id: update.id, error: "Member not found" });
            }
          } catch (e) {
            results.push({ success: false, id: update.id, error: "Update failed" });
          }
        }
      }

      res.json({ success: true, results });
    } catch (error) {
      res.status(500).json({ error: "Batch save failed" });
    }
  });

  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings || {});
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const result = insertClubSettingsSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const settings = await storage.updateSettings(result.data);
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  app.post("/api/ai/parse-receipt", async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Image is required" });
      }
      const result = await parseReceiptImage(image);
      res.json(result);
    } catch (error) {
      console.error("Receipt parsing error:", error);
      res.status(500).json({ error: "Failed to parse receipt" });
    }
  });

  app.post("/api/ai/parse-text", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: "Text is required" });
      }
      const result = await parsePaymentText(text);
      res.json(result);
    } catch (error) {
      console.error("Text parsing error:", error);
      res.status(500).json({ error: "Failed to parse text" });
    }
  });

  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getClubEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getClubEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const result = insertClubEventSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const event = await storage.createClubEvent(result.data);
      res.status(201).json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.patch("/api/events/:id", async (req, res) => {
    try {
      const result = insertClubEventSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const event = await storage.updateClubEvent(req.params.id, result.data);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to update event" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteClubEvent(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  app.get("/api/tournaments", async (req, res) => {
    try {
      const tournaments = await storage.getTournaments();
      res.json(tournaments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tournaments" });
    }
  });

  app.get("/api/tournaments/:id", async (req, res) => {
    try {
      const tournament = await storage.getTournament(req.params.id);
      if (!tournament) {
        return res.status(404).json({ error: "Tournament not found" });
      }
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tournament" });
    }
  });

  app.post("/api/tournaments", async (req, res) => {
    try {
      const result = insertTournamentSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const tournament = await storage.createTournament(result.data);
      res.status(201).json(tournament);
    } catch (error) {
      res.status(500).json({ error: "Failed to create tournament" });
    }
  });

  app.patch("/api/tournaments/:id", async (req, res) => {
    try {
      const result = insertTournamentSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const tournament = await storage.updateTournament(req.params.id, result.data);
      if (!tournament) {
        return res.status(404).json({ error: "Tournament not found" });
      }
      res.json(tournament);
    } catch (error) {
      res.status(500).json({ error: "Failed to update tournament" });
    }
  });

  app.delete("/api/tournaments/:id", async (req, res) => {
    try {
      await storage.deleteTournamentEntriesByTournament(req.params.id);
      const deleted = await storage.deleteTournament(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Tournament not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete tournament" });
    }
  });

  app.get("/api/tournaments/:tournamentId/entries", async (req, res) => {
    try {
      const entries = await storage.getTournamentEntries(req.params.tournamentId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch entries" });
    }
  });

  app.post("/api/tournaments/:tournamentId/entries", async (req, res) => {
    try {
      const data = { ...req.body, tournamentId: req.params.tournamentId };
      const result = insertTournamentEntrySchema.safeParse(data);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const entry = await storage.createTournamentEntry(result.data);
      await storage.addMemberPoints(result.data.memberId, 3);
      res.status(201).json(entry);
    } catch (error) {
      res.status(500).json({ error: "Failed to create entry" });
    }
  });

  app.patch("/api/tournament-entries/:id", async (req, res) => {
    try {
      const result = insertTournamentEntrySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const entry = await storage.updateTournamentEntry(req.params.id, result.data);
      if (!entry) {
        return res.status(404).json({ error: "Entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ error: "Failed to update entry" });
    }
  });

  app.delete("/api/tournament-entries/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTournamentEntry(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Entry not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete entry" });
    }
  });

  app.get("/api/monthly-meetings", async (req, res) => {
    try {
      const meetings = await storage.getMonthlyMeetings();
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch meetings" });
    }
  });

  app.get("/api/monthly-meetings/by-date", async (req, res) => {
    try {
      const { year, month } = req.query;
      if (!year || !month) {
        return res.status(400).json({ error: "Year and month are required" });
      }
      const meeting = await storage.getMonthlyMeetingByYearMonth(
        year as string,
        month as string
      );
      res.json(meeting || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch meeting" });
    }
  });

  app.post("/api/monthly-meetings", async (req, res) => {
    try {
      const result = insertMonthlyMeetingSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const meeting = await storage.createMonthlyMeeting(result.data);
      res.status(201).json(meeting);
    } catch (error) {
      res.status(500).json({ error: "Failed to create meeting" });
    }
  });

  app.delete("/api/monthly-meetings/:id", async (req, res) => {
    try {
      await storage.deleteMeetingEntriesByMeeting(req.params.id);
      const deleted = await storage.deleteMonthlyMeeting(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Meeting not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete meeting" });
    }
  });

  app.get("/api/monthly-meetings/:meetingId/entries", async (req, res) => {
    try {
      const entries = await storage.getMeetingEntries(req.params.meetingId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch entries" });
    }
  });

  app.post("/api/monthly-meetings/:meetingId/entries", async (req, res) => {
    try {
      const data = { ...req.body, meetingId: req.params.meetingId };
      const result = insertMeetingEntrySchema.safeParse(data);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const entry = await storage.createMeetingEntry(result.data);
      if (result.data.attended === 1) {
        await storage.addMemberPoints(result.data.memberId, 2);
      }
      res.status(201).json(entry);
    } catch (error) {
      res.status(500).json({ error: "Failed to create entry" });
    }
  });

  app.patch("/api/meeting-entries/:id", async (req, res) => {
    try {
      const result = insertMeetingEntrySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      const entry = await storage.updateMeetingEntry(req.params.id, result.data);
      if (!entry) {
        return res.status(404).json({ error: "Entry not found" });
      }
      res.json(entry);
    } catch (error) {
      res.status(500).json({ error: "Failed to update entry" });
    }
  });

  app.delete("/api/meeting-entries/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteMeetingEntry(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Entry not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete entry" });
    }
  });

  app.post("/api/members/reset-points", async (req, res) => {
    try {
      await storage.resetAllPoints();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to reset points" });
    }
  });

  app.get("/api/backup", async (req, res) => {
    try {
      const [members, payments, courts, bookings, tournaments, monthlyMeetings, settings] = await Promise.all([
        storage.getMembers(),
        storage.getPayments(),
        storage.getCourts(),
        storage.getBookings(),
        storage.getTournaments(),
        storage.getMonthlyMeetings(),
        storage.getSettings(),
      ]);
      res.json({ members, payments, courts, bookings, tournaments, monthlyMeetings, settings, exportDate: new Date().toISOString() });
    } catch (error) {
      console.error("Backup export error:", error);
      res.status(500).json({ error: "Failed to export backup" });
    }
  });

  app.post("/api/backup", async (req, res) => {
    try {
      const { members, payments, courts, bookings, tournaments, monthlyMeetings } = req.body;
      let imported = { members: 0, payments: 0, courts: 0, bookings: 0, tournaments: 0, monthlyMeetings: 0, errors: [] as string[] };
      
      if (members?.length) {
        for (const m of members) {
          try {
            const { id, ...data } = m;
            await storage.createMember(data);
            imported.members++;
          } catch (err) {
            console.error("Member import error:", m.name, err);
            imported.errors.push(`Member ${m.name}: ${String(err)}`);
          }
        }
      }
      if (payments?.length) {
        for (const p of payments) {
          try {
            const { id, ...data } = p;
            await storage.createPayment(data);
            imported.payments++;
          } catch (err) {
            console.error("Payment import error:", err);
            imported.errors.push(`Payment: ${String(err)}`);
          }
        }
      }
      if (courts?.length) {
        for (const c of courts) {
          try {
            const { id, ...data } = c;
            await storage.createCourt(data);
            imported.courts++;
          } catch (err) {
            console.error("Court import error:", err);
            imported.errors.push(`Court: ${String(err)}`);
          }
        }
      }
      if (bookings?.length) {
        for (const b of bookings) {
          try {
            const { id, ...data } = b;
            await storage.createBooking(data);
            imported.bookings++;
          } catch (err) {
            console.error("Booking import error:", err);
            imported.errors.push(`Booking: ${String(err)}`);
          }
        }
      }
      if (tournaments?.length) {
        for (const t of tournaments) {
          try {
            const { id, ...data } = t;
            await storage.createTournament(data);
            imported.tournaments++;
          } catch (err) {
            console.error("Tournament import error:", err);
            imported.errors.push(`Tournament: ${String(err)}`);
          }
        }
      }
      if (monthlyMeetings?.length) {
        for (const m of monthlyMeetings) {
          try {
            const { id, ...data } = m;
            await storage.createMonthlyMeeting(data);
            imported.monthlyMeetings++;
          } catch (err) {
            console.error("Monthly meeting import error:", err);
            imported.errors.push(`MonthlyMeeting: ${String(err)}`);
          }
        }
      }
      const { settings } = req.body;
      if (settings) {
        try {
          const { id, ...data } = settings;
          await storage.updateSettings(data);
        } catch (err) {
          console.error("Settings import error:", err);
          imported.errors.push(`Settings: ${String(err)}`);
        }
      }
      res.json({ success: true, imported });
    } catch (error) {
      console.error("Backup import error:", error);
      res.status(500).json({ error: "Failed to import backup", details: String(error) });
    }
  });

  return httpServer;
}
