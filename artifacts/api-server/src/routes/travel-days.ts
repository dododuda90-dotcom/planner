import { Router } from "express";
import { db, travelDaysTable } from "@workspace/db";
import {
  ListTravelDaysParams,
  AddTravelDayParams,
  AddTravelDayBody,
  DeleteTravelDayParams,
} from "@workspace/api-zod";
import { eq, and } from "drizzle-orm";

const router = Router();

// GET /shifts/:id/travel-days
router.get("/shifts/:id/travel-days", async (req, res) => {
  const parsed = ListTravelDaysParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const rows = await db
      .select()
      .from(travelDaysTable)
      .where(eq(travelDaysTable.shiftId, parsed.data.id));

    res.json(
      rows.map((r) => ({
        id: r.id,
        shiftId: r.shiftId,
        date: r.date,
        direction: r.direction,
        notes: r.notes,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Failed to list travel days");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /shifts/:id/travel-days
router.post("/shifts/:id/travel-days", async (req, res) => {
  const paramsParsed = AddTravelDayParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = AddTravelDayBody.safeParse(req.body);

  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  try {
    const [inserted] = await db
      .insert(travelDaysTable)
      .values({
        shiftId: paramsParsed.data.id,
        date: bodyParsed.data.date,
        direction: bodyParsed.data.direction,
        notes: bodyParsed.data.notes,
      })
      .returning();

    res.status(201).json({
      id: inserted.id,
      shiftId: inserted.shiftId,
      date: inserted.date,
      direction: inserted.direction,
      notes: inserted.notes,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to add travel day");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /shifts/:id/travel-days/:travelDayId
router.delete("/shifts/:id/travel-days/:travelDayId", async (req, res) => {
  const parsed = DeleteTravelDayParams.safeParse({
    id: Number(req.params.id),
    travelDayId: Number(req.params.travelDayId),
  });

  if (!parsed.success) {
    res.status(400).json({ error: "Invalid params" });
    return;
  }

  try {
    await db
      .delete(travelDaysTable)
      .where(
        and(
          eq(travelDaysTable.id, parsed.data.travelDayId),
          eq(travelDaysTable.shiftId, parsed.data.id)
        )
      );
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete travel day");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
