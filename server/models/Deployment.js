
import mongoose from "mongoose";

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    version: {
      type: String,
      required: true,
      trim: true,
    },

    environment: {
      type: String,
      enum: ["Development", "Staging", "Production"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Successful",
        "Failed",
        "In Progress",
        "Rolled Back",
      ],
      default: "In Progress",
    },

    deployedBy: {
      type: String,
      required: true,
    },

    commitIdentifier: {
      type: String,
      default: "",
    },

    deploymentNotes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

deploymentSchema.index({ service: 1 });
deploymentSchema.index({ environment: 1, status: 1 });
deploymentSchema.index({ createdAt: -1 });

const Deployment = mongoose.model(
  "Deployment",
  deploymentSchema
);

export default Deployment;
