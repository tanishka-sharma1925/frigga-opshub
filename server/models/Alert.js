
import mongoose from "mongoose";

const alertSchema = new mongoose.Schema(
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

    relatedService: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      required: true,
    },

    category: {
      type: String,
      enum: [
        "Infrastructure",
        "Performance",
        "Security",
        "Availability",
        "Deployment",
        "Other",
      ],
      required: true,
    },

    status: {
      type: String,
      enum: ["New", "Acknowledged", "Resolved"],
      default: "New",
    },
  },
  {
    timestamps: true,
  }
);

alertSchema.index({ severity: 1, status: 1 });
alertSchema.index({ relatedService: 1 });

const Alert = mongoose.model("Alert", alertSchema);

export default Alert;
