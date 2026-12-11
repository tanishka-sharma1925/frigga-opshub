
import Service from "../models/Service.js";
import Activity from "../models/Activity.js";

// Helper: Record service activity
const logServiceActivity = async (title, description, serviceId) => {
  try {
    await Activity.create({
      title,
      description,
      category: "Service",
      relatedEntity: serviceId,
      entityModel: "Service",
    });
  } catch (error) {
    // Activity logging should not interrupt the main operation
    console.error("Service activity logging error:", error.message);
  }
};

// GET all services
export const getServices = async (req, res) => {
  try {
    const services = await Service.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET single service

export const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while retrieving service",
    });
  }
};

// CREATE service
export const createService = async (req, res) => {
  try {
    const service = await Service.create(req.body);

    await logServiceActivity(
      "Service Registered",
      `${service.name} service was registered.`,
      service._id
    );

    res.status(201).json({
      success: true,
      data: service,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE service
export const updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    await logServiceActivity(
      "Service Updated",
      `${service.name} service details were updated.`,
      service._id
    );

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE service
export const deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(
      req.params.id
    );

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found",
      });
    }

    await logServiceActivity(
      "Service Deleted",
      `${service.name} service was deleted from OpsHub.`,
      service._id
    );

    res.status(200).json({
      success: true,
      message: "Service deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
