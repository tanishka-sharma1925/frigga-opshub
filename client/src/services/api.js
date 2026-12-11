
import axios from "axios";

const API = axios.create({
  baseURL: "https://frigga-opshub-api.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT to authenticated requests

API.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("opshub_token") ||
      sessionStorage.getItem("opshub_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);


// AUTHENTICATION
export const loginUser = (credentials) =>
  API.post("/auth/login", credentials);

export const registerUser = (userData) =>
  API.post("/auth/register", userData);

// SERVICES
export const getServices = () => API.get("/services");
export const createService = (data) => API.post("/services", data);
export const updateService = (id, data) =>
  API.put(`/services/${id}`, data);
export const deleteService = (id) => API.delete(`/services/${id}`);

// INCIDENTS
export const getIncidents = () => API.get("/incidents");
export const createIncident = (data) => API.post("/incidents", data);
export const updateIncident = (id, data) =>
  API.put(`/incidents/${id}`, data);
export const deleteIncident = (id) => API.delete(`/incidents/${id}`);

// DEPLOYMENTS
export const getDeployments = () => API.get("/deployments");
export const createDeployment = (data) =>
  API.post("/deployments", data);
export const updateDeployment = (id, data) =>
  API.put(`/deployments/${id}`, data);
export const deleteDeployment = (id) =>
  API.delete(`/deployments/${id}`);

// ALERTS
export const getAlerts = () => API.get("/alerts");
export const createAlert = (data) => API.post("/alerts", data);
export const updateAlert = (id, data) =>
  API.put(`/alerts/${id}`, data);
export const deleteAlert = (id) => API.delete(`/alerts/${id}`);

// ACTIVITIES
export const getActivities = () => API.get("/activities");

export default API;
