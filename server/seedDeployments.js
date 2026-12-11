
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Service from "./models/Service.js";
import Deployment from "./models/Deployment.js";

dotenv.config();

const seedDeployments = async () => {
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

    if (!payment || !analytics || !authentication) {
      throw new Error("Required services not found. Run node seed.js first.");
    }

    // Sample deployment records
    const deployments = [
      {
        service: payment._id,
        version: "v2.4.1",
        environment: "Production",
        status: "Successful",
        deployedBy: "Rahul Sharma",
        commitIdentifier: "a8f3c21",
        deploymentNotes: "Payment gateway performance improvements.",
      },
      {
        service: analytics._id,
        version: "v1.8.0",
        environment: "Staging",
        status: "In Progress",
        deployedBy: "Priya Verma",
        commitIdentifier: "b7d9e42",
        deploymentNotes: "Updated analytics dashboard and reporting.",
      },
      {
        service: authentication._id,
        version: "v3.1.2",
        environment: "Production",
        status: "Failed",
        deployedBy: "Aarav Mehta",
        commitIdentifier: "c5e2f91",
        deploymentNotes: "Authentication deployment encountered an error.",
      },
      {
        service: payment._id,
        version: "v2.4.0",
        environment: "Development",
        status: "Rolled Back",
        deployedBy: "Rahul Sharma",
        commitIdentifier: "d4a6b82",
        deploymentNotes: "Previous release restored after testing.",
      },
    ];

    // Insert or update records without creating duplicates
    for (const deployment of deployments) {
      await Deployment.findOneAndUpdate(
        {
          service: deployment.service,
          version: deployment.version,
          environment: deployment.environment,
        },
        { $set: deployment },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );
    }

    console.log("Deployments seeded successfully!");
    console.log(
      "Total deployments:",
      await Deployment.countDocuments()
    );

  } catch (error) {
    console.error("Deployment seeding failed:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
    console.log("Database connection closed.");
  }
};

seedDeployments();