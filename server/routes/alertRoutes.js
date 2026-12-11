
import express from "express";

import {
  getAlerts,
  getAlertById,
  createAlert,
  updateAlert,
  deleteAlert,
} from "../controllers/alertController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC: View alerts
router.get("/", getAlerts);
router.get("/:id", getAlertById);

// ADMIN ONLY: Modify alerts
router.post("/", protect, adminOnly, createAlert);
router.put("/:id", protect, adminOnly, updateAlert);
router.delete("/:id", protect, adminOnly, deleteAlert);

export default router;
