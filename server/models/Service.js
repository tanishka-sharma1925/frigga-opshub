
import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    owner: {
      type: String,
      required: true,
    },

    environment: {
      type: String,
      enum: ["Development", "Staging", "Production"],
      required: true,
    },

    healthStatus: {
      type: String,
      enum: ["Healthy", "Degraded", "Critical"],
      default: "Healthy",
    },

    technologyStack: {
      type: [String],
      default: [],
    },

    repositoryUrl: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

serviceSchema.index({ name: 1 });
serviceSchema.index({ environment: 1, healthStatus: 1 });

const Service = mongoose.model("Service", serviceSchema);

export default Service;
