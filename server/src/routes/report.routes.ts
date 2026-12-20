import { Router } from 'express';
import type Database from 'better-sqlite3';
import { createReportController } from '../controllers/report.controller';

export function createReportRoutes(database: Database.Database): Router {
  const router = Router();
  router.get('/', createReportController(database));
  return router;
}
