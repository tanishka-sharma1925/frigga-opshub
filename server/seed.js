
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Service from "./models/Service.js";

dotenv.config();

const services = [
  {
    name: "Payment Gateway",
    description: "Handles secure payment processing.",
    owner: "Platform Engineering",
    environment: "Production",
    healthStatus: "Healthy",
    technologyStack: ["Node.js", "MongoDB", "AWS"],
    repositoryUrl: "https://github.com/example/payment"
  },
  {
    name: "User Authentication",
    description: "Manages authentication and authorization.",
    owner: "Backend Engineering",
    environment: "Production",
    healthStatus: "Healthy",
    technologyStack: ["React", "Node.js", "JWT"],
    repositoryUrl: "https://github.com/example/auth"
  },
  {
    name: "Analytics Dashboard",
    description: "Provides operational analytics and reports.",
    owner: "Data Engineering",
    environment: "Staging",
    healthStatus: "Degraded",
    technologyStack: ["React", "Python", "MongoDB"],
    repositoryUrl: "https://github.com/example/analytics"
  },
  {
    name: "Notification Service",
    description: "Manages email and system notifications.",
    owner: "Platform Engineering",
    environment: "Development",
    healthStatus: "Healthy",
    technologyStack: ["Node.js", "Express"],
    repositoryUrl: "https://github.com/example/notifications"
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    for (const service of services) {
      await Service.findOneAndUpdate(
        { name: service.name },
        { $set: service },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Sample services inserted successfully!");

    const count = await Service.countDocuments();
    console.log(`Total services in database: ${count}`);

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

seedDatabase();
