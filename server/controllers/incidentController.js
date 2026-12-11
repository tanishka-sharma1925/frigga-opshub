
import Incident from "../models/Incident.js";
import Activity from "../models/Activity.js";

// Helper: Record incident activity
const logIncidentActivity = async (title, description, incidentId) => {
  try {
    await Activity.create({
      title,
      description,
      category: "Incident",
      relatedEntity: incidentId,
      entityModel: "Incident",
    });
  } catch (error) {
    console.error("Incident activity logging error:", error.message);
  }
};

// GET all incidents
export const getIncidents = async (req, res) => {
  try {
    const incidents = await Incident.find()
      .populate("affectedService", "name environment")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET incident by ID

export const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate("affectedService", "name environment");

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while retrieving incident",
    });
  }
};

// CREATE incident
export const createIncident = async (req, res) => {
  try {
    const incident = await Incident.create(req.body);

    await logIncidentActivity(
      "Incident Created",
      `${incident.title} incident was reported.`,
      incident._id
    );

    res.status(201).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE incident
export const updateIncident = async (req, res) => {
  try {
    const previousIncident = await Incident.findById(req.params.id);

    if (!previousIncident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    const previousStatus = previousIncident.status;

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (incident.status === "Resolved" && previousStatus !== "Resolved") {
      await logIncidentActivity(
        "Incident Resolved",
        `${incident.title} incident was resolved.`,
        incident._id
      );
    } else {
      await logIncidentActivity(
        "Incident Updated",
        `${incident.title} incident details were updated.`,
        incident._id
      );
    }

    res.status(200).json({
      success: true,
      data: incident,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE incident
export const deleteIncident = async (req, res) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    await logIncidentActivity(
      "Incident Deleted",
      `${incident.title} incident was deleted from OpsHub.`,
      incident._id
    );

    res.status(200).json({
      success: true,
      message: "Incident deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
