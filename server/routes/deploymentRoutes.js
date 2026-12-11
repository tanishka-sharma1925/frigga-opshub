
import express from "express";

import {
  getDeployments,
  getDeploymentById,
  createDeployment,
  updateDeployment,
  deleteDeployment,
} from "../controllers/deploymentController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC: View deployments
router.get("/", getDeployments);
router.get("/:id", getDeploymentById);

// ADMIN ONLY: Modify deployments
router.post("/", protect, adminOnly, createDeployment);
router.put("/:id", protect, adminOnly, updateDeployment);
router.delete("/:id", protect, adminOnly, deleteDeployment);

export default router;
