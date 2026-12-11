
import express from "express";

import {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
} from "../controllers/incidentController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC: View incidents
router.get("/", getIncidents);
router.get("/:id", getIncidentById);

// ADMIN ONLY: Modify incidents
router.post("/", protect, adminOnly, createIncident);
router.put("/:id", protect, adminOnly, updateIncident);
router.delete("/:id", protect, adminOnly, deleteIncident);

export default router;
