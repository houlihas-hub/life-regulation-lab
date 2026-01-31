import { type ManualSection, type InsertManualSection } from "@shared/schema";

// This interface is technically unused for the local-only app, 
// but kept for structural consistency with the template.
export interface IStorage {
  // Add methods if we ever decide to sync to backend
}

export class MemStorage implements IStorage {
  constructor() {
    // No-op
  }
}

export const storage = new MemStorage();
