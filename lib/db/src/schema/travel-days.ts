import { pgTable, serial, integer, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { shiftsTable } from "./shifts";

export const travelDaysTable = pgTable("travel_days", {
  id: serial("id").primaryKey(),
  shiftId: integer("shift_id").notNull().references(() => shiftsTable.id, { onDelete: "cascade" }),
  date: text("date").notNull(),
  direction: text("direction").notNull().default("departure"),
  notes: text("notes"),
});

export const insertTravelDaySchema = createInsertSchema(travelDaysTable).omit({ id: true });
export type InsertTravelDay = z.infer<typeof insertTravelDaySchema>;
export type TravelDay = typeof travelDaysTable.$inferSelect;
