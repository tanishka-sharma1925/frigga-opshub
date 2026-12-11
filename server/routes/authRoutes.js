import express from "express";
import {
  loginUser,
  registerUser
} from "../controllers/authController.js";

const router = express.Router();

// Registration endpoint
router.post("/register", registerUser);

// Login endpoint
router.post("/login", loginUser);

export default router;