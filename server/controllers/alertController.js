
import Alert from "../models/Alert.js";
import Activity from "../models/Activity.js";

// Helper: Record alert activity
const logAlertActivity = async (title, description, alertId) => {
  try {
    await Activity.create({
      title,
      description,
      category: "Alert",
      relatedEntity: alertId,
      entityModel: "Alert",
    });
  } catch (error) {
    console.error("Alert activity logging error:", error.message);
  }
};

// GET all alerts
export const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find()
      .populate("relatedService", "name environment")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET alert by ID
export const getAlertById = async (req, res) => {
  try {
    const alert = await Alert.findById(req.params.id)
      .populate("relatedService", "name environment");

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid alert ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while retrieving alert",
    });
  }
};

// CREATE alert
export const createAlert = async (req, res) => {
  try {
    const alert = await Alert.create(req.body);

    await logAlertActivity(
      "Alert Created",
      `${alert.title} alert was created with ${alert.severity} severity.`,
      alert._id
    );

    res.status(201).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE alert
export const updateAlert = async (req, res) => {
  try {
    const previousAlert = await Alert.findById(req.params.id);

    if (!previousAlert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    const previousStatus = previousAlert.status;

    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    let activityTitle = "Alert Updated";

    if (alert.status !== previousStatus) {
      if (alert.status === "Acknowledged") {
        activityTitle = "Alert Acknowledged";
      } else if (alert.status === "Resolved") {
        activityTitle = "Alert Resolved";
      }
    }

    await logAlertActivity(
      activityTitle,
      `${alert.title} alert status is now ${alert.status}.`,
      alert._id
    );

    res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE alert
export const deleteAlert = async (req, res) => {
  try {
    const alert = await Alert.findByIdAndDelete(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: "Alert not found",
      });
    }

    await logAlertActivity(
      "Alert Deleted",
      `${alert.title} alert was deleted from OpsHub.`,
      alert._id
    );

    res.status(200).json({
      success: true,
      message: "Alert deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
