import { Router } from "express";
import { db, shiftsTable, travelDaysTable, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

function calcDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.max(Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1, 1);
}

// GET /dashboard
router.get("/dashboard", async (req, res) => {
  try {
    const [allShifts, settingsRows] = await Promise.all([
      db.select().from(shiftsTable),
      db.select().from(settingsTable).limit(1),
    ]);

    const currency = settingsRows.length > 0 ? settingsRows[0].currency : "EUR";
    const currentYear = new Date().getFullYear();

    let totalEarnings = 0;
    let currentYearEarnings = 0;
    let totalDaysOffshore = 0;
    let totalTravelDaysCount = 0;
    const plannedShifts = allShifts.filter((s) => s.status === "planned").length;
    const completedShifts = allShifts.filter((s) => s.status === "completed").length;

    for (const shift of allShifts) {
      const travelRows = await db.select().from(travelDaysTable).where(eq(travelDaysTable.shiftId, shift.id));
      const totalDays = calcDays(shift.startDate, shift.endDate);
      const travelDays = travelRows.length;
      const workDays = Math.max(totalDays - travelDays, 0);
      const dayRate = parseFloat(shift.dayRate);
      const earnings = workDays * dayRate + travelDays * dayRate * 0.5;

      totalEarnings += earnings;
      totalDaysOffshore += totalDays;
      totalTravelDaysCount += travelDays;

      const year = new Date(shift.startDate).getFullYear();
      if (year === currentYear) {
        currentYearEarnings += earnings;
      }
    }

    // Find upcoming planned shift (closest future start date)
    const today = new Date().toISOString().split("T")[0];
    const upcoming = allShifts
      .filter((s) => s.status === "planned" && s.startDate >= today)
      .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];

    let upcomingShift = null;
    if (upcoming) {
      const travelRows = await db.select().from(travelDaysTable).where(eq(travelDaysTable.shiftId, upcoming.id));
      const totalDays = calcDays(upcoming.startDate, upcoming.endDate);
      const travelDays = travelRows.length;
      const workDays = Math.max(totalDays - travelDays, 0);
      const dayRate = parseFloat(upcoming.dayRate);
      const earnings = workDays * dayRate + travelDays * dayRate * 0.5;
      upcomingShift = {
        id: upcoming.id,
        vesselName: upcoming.vesselName,
        startDate: upcoming.startDate,
        endDate: upcoming.endDate,
        status: upcoming.status,
        notes: upcoming.notes,
        totalDays,
        workDays,
        travelDays,
        dayRate,
        earnings: Math.round(earnings * 100) / 100,
        currency: upcoming.currency,
        createdAt: upcoming.createdAt.toISOString(),
      };
    }

    res.json({
      totalEarnings: Math.round(totalEarnings * 100) / 100,
      currency,
      plannedShifts,
      completedShifts,
      totalDaysOffshore,
      totalTravelDays: totalTravelDaysCount,
      upcomingShift,
      currentYearEarnings: Math.round(currentYearEarnings * 100) / 100,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
