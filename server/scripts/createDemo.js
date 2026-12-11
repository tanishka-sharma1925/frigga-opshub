
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

dotenv.config();

const createDemo = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "demo@friggaopshub.com";
    const password = "demo123456";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("Demo account already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: "Demo User",
      email,
      password: hashedPassword,
      role: "demo",
    });

    console.log("Demo account created successfully.");
  } catch (error) {
    console.error("Demo account creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createDemo();
