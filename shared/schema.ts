import { z } from "zod";

// Note: This is a local-only app. These schemas are used for
// frontend form validation and type safety only. No database is used.

// 1. Operating Manual Sections
export interface ManualSection {
  id: string;
  title: string;
  content: string;
  order: number;
  isCustom?: boolean;
}

export const insertManualSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  order: z.number(),
  isCustom: z.boolean().optional().default(false),
});

export type InsertManualSection = z.infer<typeof insertManualSectionSchema>;

// 2. TRACE -> RESET -> CLEAR Cycles
export interface Cycle {
  id: string;
  date: Date;
  tags?: string[] | null;
  
  // TRACE
  trigger?: string | null;
  state?: string | null;
  earlySigns?: string | null;
  bodyFactors?: string | null;
  traceNotes?: string | null;

  // RESET
  stabilisingAction?: string | null;
  whatHelped?: string | null;
  whatDidnt?: string | null;
  recoveryDuration?: string | null;
  resetNotes?: string | null;

  // CLEAR
  reEntryConditions?: string | null;
  returnedTo?: string | null;
  insights?: string | null;
}

export const insertCycleSchema = z.object({
  id: z.string(),
  date: z.date(),
  tags: z.array(z.string()).nullable().optional(),
  trigger: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  earlySigns: z.string().nullable().optional(),
  bodyFactors: z.string().nullable().optional(),
  traceNotes: z.string().nullable().optional(),
  stabilisingAction: z.string().nullable().optional(),
  whatHelped: z.string().nullable().optional(),
  whatDidnt: z.string().nullable().optional(),
  recoveryDuration: z.string().nullable().optional(),
  resetNotes: z.string().nullable().optional(),
  reEntryConditions: z.string().nullable().optional(),
  returnedTo: z.string().nullable().optional(),
  insights: z.string().nullable().optional(),
});

export type InsertCycle = z.infer<typeof insertCycleSchema>;

// 3. Experiments
export interface Experiment {
  id: string;
  name: string;
  hypothesis: string;
  steps: string;
  duration?: string | null;
  results?: string | null;
  insights?: string | null;
  status?: string;
  startDate?: Date | null;
}

export const insertExperimentSchema = z.object({
  id: z.string(),
  name: z.string(),
  hypothesis: z.string(),
  steps: z.string(),
  duration: z.string().nullable().optional(),
  results: z.string().nullable().optional(),
  insights: z.string().nullable().optional(),
  status: z.string().optional().default("active"),
  startDate: z.date().optional(),
});

export type InsertExperiment = z.infer<typeof insertExperimentSchema>;

// Export for Frontend usage
export type CycleStep = 'trace' | 'reset' | 'clear';
