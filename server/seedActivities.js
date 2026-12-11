
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Activity from "./models/Activity.js";
import Service from "./models/Service.js";
import Incident from "./models/Incident.js";

dotenv.config();

const seedActivities = async () => {
  try {
    await connectDB();

    const payment = await Service.findOne({
      name: "Payment Gateway",
    });

    const analytics = await Service.findOne({
      name: "Analytics Dashboard",
    });

    const incident = await Incident.findOne({
      title: "Payment API Response Delay",
    });

    if (!payment || !analytics || !incident) {
      throw new Error("Required services or incidents not found.");
    }

    const activities = [
      {
        title: "Payment Gateway Registered",
        description: "Payment Gateway service was added to OpsHub.",
        category: "Service",
        relatedEntity: payment._id,
        entityModel: "Service",
      },
      {
        title: "Analytics Dashboard Registered",
        description: "Analytics Dashboard service was registered.",
        category: "Service",
        relatedEntity: analytics._id,
        entityModel: "Service",
      },
      {
        title: "Payment API Incident Created",
        description: "A payment response delay incident was reported.",
        category: "Incident",
        relatedEntity: incident._id,
        entityModel: "Incident",
      },
    ];

    for (const activity of activities) {
      await Activity.findOneAndUpdate(
        { title: activity.title },
        { $set: activity },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Activities seeded successfully!");
    console.log(
      "Total activities:",
      await Activity.countDocuments()
    );

  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedActivities();
