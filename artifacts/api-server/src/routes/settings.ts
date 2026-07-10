import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { UpdateSettingsBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router = Router();

async function getOrCreateSettings() {
  const rows = await db.select().from(settingsTable).limit(1);
  if (rows.length > 0) return rows[0];
  const [created] = await db
    .insert(settingsTable)
    .values({ dayRate: "300", currency: "EUR" })
    .returning();
  return created;
}

// GET /settings
router.get("/settings", async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json({
      id: settings.id,
      dayRate: parseFloat(settings.dayRate),
      currency: settings.currency,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get settings");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT /settings
router.put("/settings", async (req, res) => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error.issues });
    return;
  }

  try {
    const existing = await getOrCreateSettings();
    const updates: Record<string, string> = {};
    if (parsed.data.dayRate !== undefined) updates.dayRate = String(parsed.data.dayRate);
    if (parsed.data.currency !== undefined) updates.currency = parsed.data.currency;

    const [updated] = await db
      .update(settingsTable)
      .set(updates)
      .where(eq(settingsTable.id, existing.id))
      .returning();

    res.json({
      id: updated.id,
      dayRate: parseFloat(updated.dayRate),
      currency: updated.currency,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update settings");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
