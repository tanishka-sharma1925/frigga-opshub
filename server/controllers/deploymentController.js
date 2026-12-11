
import Deployment from "../models/Deployment.js";
import Activity from "../models/Activity.js";

// Helper: Record deployment activity
const logDeploymentActivity = async (title, description, deploymentId) => {
  try {
    await Activity.create({
      title,
      description,
      category: "Deployment",
      relatedEntity: deploymentId,
      entityModel: "Deployment",
    });
  } catch (error) {
    console.error("Deployment activity logging error:", error.message);
  }
};

// GET all deployments
export const getDeployments = async (req, res) => {
  try {
    const deployments = await Deployment.find()
      .populate("service", "name environment")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: deployments.length,
      data: deployments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET deployment by ID
export const getDeploymentById = async (req, res) => {
  try {
    const deployment = await Deployment.findById(req.params.id)
      .populate("service", "name environment");

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    res.status(200).json({
      success: true,
      data: deployment,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid deployment ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while retrieving deployment",
    });
  }
};

// CREATE deployment
export const createDeployment = async (req, res) => {
  try {
    const deployment = await Deployment.create(req.body);

    await logDeploymentActivity(
      deployment.status === "Successful"
        ? "Deployment Successful"
        : deployment.status === "Failed"
        ? "Deployment Failed"
        : "Deployment Created",
      `Version ${deployment.version} deployment was created with status ${deployment.status}.`,
      deployment._id
    );

    res.status(201).json({
      success: true,
      data: deployment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE deployment
export const updateDeployment = async (req, res) => {
  try {
    const previousDeployment = await Deployment.findById(req.params.id);

    if (!previousDeployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    const previousStatus = previousDeployment.status;

    const deployment = await Deployment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    let activityTitle = "Deployment Updated";

    if (deployment.status !== previousStatus) {
      if (deployment.status === "Successful") {
        activityTitle = "Deployment Successful";
      } else if (deployment.status === "Failed") {
        activityTitle = "Deployment Failed";
      }
    }

    await logDeploymentActivity(
      activityTitle,
      `Version ${deployment.version} deployment status is now ${deployment.status}.`,
      deployment._id
    );

    res.status(200).json({
      success: true,
      data: deployment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE deployment
export const deleteDeployment = async (req, res) => {
  try {
    const deployment = await Deployment.findByIdAndDelete(req.params.id);

    if (!deployment) {
      return res.status(404).json({
        success: false,
        message: "Deployment not found",
      });
    }

    await logDeploymentActivity(
      "Deployment Deleted",
      `Version ${deployment.version} deployment was deleted from OpsHub.`,
      deployment._id
    );

    res.status(200).json({
      success: true,
      message: "Deployment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
