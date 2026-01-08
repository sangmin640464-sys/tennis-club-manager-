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
        return res.status(400).json({ error: result.error.errors });
      }
      const member = await storage.createMember(result.data);
      
      // 완납 상태로 회원이 추가된 경우 회비 자동 생성
      const statusAmountMap: Record<string, number> = {
        "1년 완납(33만원)": 330000,
        "1년 완납(55만원)": 550000,
        "1년 완납(부부)": 550000,
        "1년 완납(지원)": 0,
      };
      
      if (member.status && statusAmountMap[member.status] !== undefined) {
        const amount = statusAmountMap[member.status];
        if (amount > 0) {
          await storage.createPayment({
            memberId: member.id,
            amount: amount,
            flow: "income",
            category: "월회비",
            type: "membership",
            status: "paid",
            date: new Date().toISOString().split("T")[0],
            description: `${member.name} ${member.status}`,
          });
        }
      }
      
      res.status(201).json(member);
    } catch (error) {
      res.status(500).json({ error: "Failed to create member" });
    }
  });

  app.patch("/api/members/:id", async (req, res) => {
    try {
      const result = insertMemberSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ error: result.error.errors });
      }
      
      // 기존 회원 정보 가져오기
      const existingMember = await storage.getMember(req.params.id);
      if (!existingMember) {
        return res.status(404).json({ error: "Member not found" });
      }
      
      // 회원 정보 업데이트
      const member = await storage.updateMember(req.params.id, result.data);
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }
      
      // 납입 상태 변경 시 회비 자동 생성
      const originalUnpaidAmount = (existingMember as any).unpaidAmount || 0;
      const newUnpaidAmount = (result.data as any).unpaidAmount || 0;
      const originalStatus = (existingMember as any).status;
      const newStatus = (result.data as any).status;
      
      // 미납금이 감소했거나 완납 상태로 변경된 경우
      if (newUnpaidAmount < originalUnpaidAmount && newUnpaidAmount === 0) {
        // 미납금이 0이 되었을 때 납입 기록 생성
        const paidAmount = originalUnpaidAmount;
        if (paidAmount > 0) {
          await storage.createPayment({
            memberId: member.id,
            amount: paidAmount,
            flow: "income",
            category: "월회비",
            type: "membership",
            status: "paid",
            date: new Date().toISOString().split("T")[0],
            description: `${member.name} 미납금 납입`,
          });
        }
      }
      
      // 완납 상태로 변경된 경우 (1년 완납 등)
      const statusAmountMap: Record<string, number> = {
        "1년 완납(33만원)": 330000,
        "1년 완납(55만원)": 550000,
        "1년 완납(부부)": 550000,
        "1년 완납(지원)": 0,
      };
      
      if (originalStatus !== newStatus && statusAmountMap[newStatus] !== undefined) {
        const amount = statusAmountMap[newStatus];
        if (amount > 0) {
          await storage.createPayment({
            memberId: member.id,
            amount: amount,
            flow: "income",
            category: "월회비",
            type: "membership",
            status: "paid",
            date: new Date().toISOString().split("T")[0],
            description: `${member.name} ${newStatus}`,
          });
        }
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

  app.post("/api/admin/import-members", async (req, res) => {
    try {
      const { members } = req.body;
      if (!Array.isArray(members)) {
        return res.status(400).json({ error: "members must be an array" });
      }

      const results: { success: boolean; id?: string; name?: string; error?: string }[] = [];
      let successCount = 0;

      for (const memberData of members) {
        try {
          // id가 있으면 제거 (새로 생성)
          const { id, ...memberWithoutId } = memberData;
          const validation = insertMemberSchema.safeParse(memberWithoutId);
          
          if (!validation.success) {
            results.push({ 
              success: false, 
              name: memberData.name || "Unknown", 
              error: "Validation failed" 
            });
            continue;
          }

          const newMember = await storage.createMember(validation.data);
          results.push({ success: true, id: newMember.id, name: newMember.name });
          successCount++;
        } catch (error: any) {
          results.push({ 
            success: false, 
            name: memberData.name || "Unknown", 
            error: error.message || "Failed to create member" 
          });
        }
      }

      res.json({ 
        success: true, 
        count: successCount, 
        total: members.length,
        results 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to import members" });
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

  app.get("/api/admin/backup", async (req, res) => {
    try {
      const backup = await storage.exportBackup();
      res.json(backup);
    } catch (error) {
      res.status(500).json({ error: "Failed to export backup" });
    }
  });

  app.post("/api/admin/restore", async (req, res) => {
    try {
      const backupData = req.body;
      if (!backupData || !backupData.version) {
        return res.status(400).json({ error: "Invalid backup data: missing version" });
      }
      if (!Array.isArray(backupData.members)) {
        return res.status(400).json({ error: "Invalid backup data: members must be an array" });
      }
      if (!Array.isArray(backupData.payments)) {
        return res.status(400).json({ error: "Invalid backup data: payments must be an array" });
      }
      if (!Array.isArray(backupData.courts)) {
        return res.status(400).json({ error: "Invalid backup data: courts must be an array" });
      }
      if (!Array.isArray(backupData.bookings)) {
        return res.status(400).json({ error: "Invalid backup data: bookings must be an array" });
      }
      if (!Array.isArray(backupData.tournaments)) {
        return res.status(400).json({ error: "Invalid backup data: tournaments must be an array" });
      }
      if (!Array.isArray(backupData.tournamentEntries)) {
        return res.status(400).json({ error: "Invalid backup data: tournamentEntries must be an array" });
      }
      if (!Array.isArray(backupData.monthlyMeetings)) {
        return res.status(400).json({ error: "Invalid backup data: monthlyMeetings must be an array" });
      }
      if (!Array.isArray(backupData.meetingEntries)) {
        return res.status(400).json({ error: "Invalid backup data: meetingEntries must be an array" });
      }
      await storage.importBackup(backupData);
      res.json({ success: true, message: "Backup restored successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to restore backup" });
    }
  });

  return httpServer;
}
