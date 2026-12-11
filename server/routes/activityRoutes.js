
import express from "express";

import { getActivities, getActivityById } from "../controllers/activityController.js";

const router = express.Router();

// PUBLIC: View activity records
router.get("/", getActivities);
router.get("/:id", getActivityById);

export default router;
