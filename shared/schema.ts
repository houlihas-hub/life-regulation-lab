import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Note: Since this is a local-only app, these schemas are primarily used for 
// frontend form validation and type safety, rather than DB queries.

// 1. Operating Manual Sections
export const manualSections = pgTable("manual_sections", {
  id: text("id").primaryKey(), // UUID
  title: text("title").notNull(),
  content: text("content").notNull(), // Rich text / HTML
  order: integer("order").notNull(),
  isCustom: boolean("is_custom").default(false),
});

export const insertManualSectionSchema = createInsertSchema(manualSections);
export type ManualSection = typeof manualSections.$inferSelect;
export type InsertManualSection = z.infer<typeof insertManualSectionSchema>;

// 2. TRACE -> RESET -> CLEAR Cycles
// We'll store the whole cycle as one record for simpler local management,
// or we could split them. A unified table is easier for "Cycles".

export const cycles = pgTable("cycles", {
  id: text("id").primaryKey(), // UUID
  date: timestamp("date").notNull(),
  tags: text("tags").array(),
  
  // TRACE
  trigger: text("trigger"),
  state: text("state"),
  earlySigns: text("early_signs"),
  bodyFactors: text("body_factors"),
  traceNotes: text("trace_notes"),

  // RESET
  stabilisingAction: text("stabilising_action"),
  whatHelped: text("what_helped"),
  whatDidnt: text("what_didnt"),
  recoveryDuration: text("recovery_duration"), // string to allow "2 hours" etc
  resetNotes: text("reset_notes"),

  // CLEAR
  reEntryConditions: text("re_entry_conditions"),
  returnedTo: text("returned_to"),
  insights: text("insights"),
});

export const insertCycleSchema = createInsertSchema(cycles);
export type Cycle = typeof cycles.$inferSelect;
export type InsertCycle = z.infer<typeof insertCycleSchema>;

// 3. Experiments
export const experiments = pgTable("experiments", {
  id: text("id").primaryKey(), // UUID
  name: text("name").notNull(),
  hypothesis: text("hypothesis").notNull(),
  steps: text("steps").notNull(),
  duration: text("duration"),
  results: text("results"),
  insights: text("insights"),
  status: text("status").default("active"), // active, completed, abandoned
  startDate: timestamp("start_date").defaultNow(),
});

export const insertExperimentSchema = createInsertSchema(experiments);
export type Experiment = typeof experiments.$inferSelect;
export type InsertExperiment = z.infer<typeof insertExperimentSchema>;

// Export for Frontend usage
export type CycleStep = 'trace' | 'reset' | 'clear';
