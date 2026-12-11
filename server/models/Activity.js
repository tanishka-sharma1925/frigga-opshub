
import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      enum: [
        "Service",
        "Incident",
        "Deployment",
        "Alert",
      ],
      required: true,
    },

    relatedEntity: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: "entityModel",
    },

    entityModel: {
      type: String,
      enum: [
        "Service",
        "Incident",
        "Deployment",
        "Alert",
      ],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ createdAt: -1 });
activitySchema.index({ category: 1 });

const Activity = mongoose.model(
  "Activity",
  activitySchema
);

export default Activity;
