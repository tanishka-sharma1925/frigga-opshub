
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";

import Service from "./models/Service.js";
import Incident from "./models/Incident.js";

dotenv.config();

const seedIncidents = async () => {
  try {
    await connectDB();

    const payment = await Service.findOne({
      name: "Payment Gateway",
    });

    const analytics = await Service.findOne({
      name: "Analytics Dashboard",
    });

    const authentication = await Service.findOne({
      name: "User Authentication",
    });

    if (!payment || !analytics || !authentication) {
      throw new Error("Required services not found. Run node seed.js first.");
    }

    const incidents = [
      {
        title: "Payment API Response Delay",
        description: "Payment requests are experiencing increased response times.",
        affectedService: payment._id,
        severity: "High",
        priority: "P2",
        status: "Investigating",
        assignedEngineer: "Rahul Sharma",
      },
      {
        title: "Analytics Dashboard Performance Issue",
        description: "Dashboard loading time is higher than expected.",
        affectedService: analytics._id,
        severity: "Medium",
        priority: "P3",
        status: "Open",
        assignedEngineer: "Priya Verma",
      },
      {
        title: "Authentication Service Failure",
        description: "Some users are unable to authenticate successfully.",
        affectedService: authentication._id,
        severity: "Critical",
        priority: "P1",
        status: "Acknowledged",
        assignedEngineer: "Aarav Mehta",
      },
    ];

    for (const incident of incidents) {
      await Incident.findOneAndUpdate(
        { title: incident.title },
        { $set: incident },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Sample incidents inserted successfully!");
    console.log(
      `Total incidents: ${await Incident.countDocuments()}`
    );

  } catch (error) {
    console.error("Incident seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

seedIncidents();
