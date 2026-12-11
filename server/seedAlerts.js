
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Service from "./models/Service.js";
import Alert from "./models/Alert.js";

dotenv.config();

const seedAlerts = async () => {
  try {
    await connectDB();

    // Find existing services
    const payment = await Service.findOne({
      name: "Payment Gateway",
    });

    const analytics = await Service.findOne({
      name: "Analytics Dashboard",
    });

    const authentication = await Service.findOne({
      name: "User Authentication",
    });

    const notification = await Service.findOne({
      name: "Notification Service",
    });

    if (!payment || !analytics || !authentication || !notification) {
      throw new Error("Required services not found. Run node seed.js first.");
    }

    // Sample operational alerts
    const alerts = [
      {
        title: "Critical Payment Gateway Latency",
        description: "Payment API response time has exceeded the acceptable threshold.",
        relatedService: payment._id,
        severity: "Critical",
        category: "Performance",
        status: "New",
      },
      {
        title: "Analytics Dashboard Degradation",
        description: "Dashboard loading performance has dropped below expected levels.",
        relatedService: analytics._id,
        severity: "Medium",
        category: "Availability",
        status: "Acknowledged",
      },
      {
        title: "Authentication Service Failure",
        description: "Authentication requests are experiencing intermittent failures.",
        relatedService: authentication._id,
        severity: "High",
        category: "Security",
        status: "New",
      },
      {
        title: "Notification Service Health Check",
        description: "Notification service health check completed successfully.",
        relatedService: notification._id,
        severity: "Low",
        category: "Infrastructure",
        status: "Resolved",
      },
    ];

    // Insert or update without creating duplicates
    for (const alert of alerts) {
      await Alert.findOneAndUpdate(
        { title: alert.title },
        { $set: alert },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );
    }

    console.log("Alerts seeded successfully!");
    console.log(
      "Total alerts:",
      await Alert.countDocuments()
    );

  } catch (error) {
    console.error("Alert seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

seedAlerts();
