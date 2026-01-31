import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // This is a local-only app, so no API routes are needed.
  // The frontend handles all logic via localStorage.

  return httpServer;
}
