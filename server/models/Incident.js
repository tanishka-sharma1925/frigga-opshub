
import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    affectedService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      required: true,
    },

    priority: {
      type: String,
      enum: ["P1", "P2", "P3", "P4"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Open",
        "Acknowledged",
        "Investigating",
        "Resolved",
      ],
      default: "Open",
    },

    assignedEngineer: {
      type: String,
      required: true,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    resolutionNotes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

incidentSchema.index({ severity: 1, status: 1 });
incidentSchema.index({ affectedService: 1 });

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;
