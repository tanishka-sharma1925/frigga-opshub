
import { useEffect, useMemo, useState } from "react";
import {
  getAlerts,
  createAlert,
  updateAlert,
  deleteAlert,
  getServices,
} from "../services/api";

import "../App.css";

const initialForm = {
  title: "",
  description: "",
  relatedService: "",
  severity: "Medium",
  category: "Infrastructure",
  status: "New",
};

function Alerts({ onDataChange, isAdmin = false }) {
  const [alerts, setAlerts] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Load alerts and services
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [alertResponse, serviceResponse] = await Promise.all([
        getAlerts(),
        getServices(),
      ]);

      setAlerts(alertResponse.data.data || []);
      setServices(serviceResponse.data.data || []);
    } catch (err) {
      console.error("Alert loading error:", err);
      setError("Unable to load alerts. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Alert statistics
  const totalAlerts = alerts.length;

  const newAlerts = alerts.filter(
    (alert) => alert.status === "New"
  ).length;

  const acknowledgedAlerts = alerts.filter(
    (alert) => alert.status === "Acknowledged"
  ).length;

  const criticalAlerts = alerts.filter(
    (alert) => alert.severity === "Critical"
  ).length;

  // Search and filtering
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        alert.title?.toLowerCase().includes(searchValue) ||
        alert.description?.toLowerCase().includes(searchValue) ||
        alert.relatedService?.name?.toLowerCase().includes(searchValue);

      const matchesSeverity =
        severityFilter === "All" ||
        alert.severity === severityFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        alert.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        alert.status === statusFilter;

      return (
        matchesSearch &&
        matchesSeverity &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [alerts, search, severityFilter, categoryFilter, statusFilter]);

  // Add alert
  const handleAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  // Edit alert
  const handleEdit = (alert) => {
    setEditingId(alert._id);

    setForm({
      title: alert.title || "",
      description: alert.description || "",
      relatedService:
        alert.relatedService?._id || alert.relatedService || "",
      severity: alert.severity || "Medium",
      category: alert.category || "Infrastructure",
      status: alert.status || "New",
    });

    setError("");
    setShowModal(true);
  };

  // Input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update alert
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await updateAlert(editingId, form);
      } else {
        await createAlert(form);
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingId(null);

      await loadData();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      console.error("Alert save error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to save alert. Please check the required fields."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete alert
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this alert?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteAlert(id);

      await loadData();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      console.error("Alert delete error:", err);
      setError(
        err.response?.data?.message || "Unable to delete alert."
      );
    }
  };

  // Status styling
  const getStatusClass = (status) => {
    return `status status-${(status || "")
      .toLowerCase()
      .replaceAll(" ", "-")}`;
  };

  const getSeverityClass = (severity) => {
    return `severity severity-${(severity || "").toLowerCase()}`;
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="alerts-page">
      {/* Page heading */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE / ALERTS</p>
          <h1>Alert Management</h1>
          <p className="subtitle">
            Monitor, acknowledge and resolve operational alerts.
          </p>
        </div>

        {isAdmin && (
  <button className="service-add-btn" onClick={handleAdd}>
    + Create Alert
  </button>
)}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Statistics */}
      <div className="alert-summary">
        <div className="alert-summary-card">
          <span>Total Alerts</span>
          <h2>{totalAlerts}</h2>
        </div>

        <div className="alert-summary-card">
          <span>New Alerts</span>
          <h2>{newAlerts}</h2>
        </div>

        <div className="alert-summary-card">
          <span>Acknowledged</span>
          <h2>{acknowledgedAlerts}</h2>
        </div>

        <div className="alert-summary-card">
          <span>Critical Alerts</span>
          <h2>{criticalAlerts}</h2>
        </div>
      </div>

      {/* Alerts table */}
      <section className="panel alert-directory">
        <div className="alert-toolbar">
          <input
            type="text"
            placeholder="Search alerts or services..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={severityFilter}
            onChange={(event) => setSeverityFilter(event.target.value)}
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Infrastructure">Infrastructure</option>
            <option value="Performance">Performance</option>
            <option value="Security">Security</option>
            <option value="Availability">Availability</option>
            <option value="Deployment">Deployment</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Resolved">Resolved</option>
          </select>

          <button className="refresh-btn" onClick={loadData}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="loading">Loading alerts...</p>
        ) : filteredAlerts.length === 0 ? (
          <p className="empty-state">No alerts found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="alert-table">
              <thead>
                <tr>
                  <th>Alert</th>
                  <th>Related Service</th>
                  <th>Severity</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredAlerts.map((alert) => (
                  <tr key={alert._id}>
                    <td>
                      <strong>{alert.title}</strong>
                      <small>{alert.description}</small>
                    </td>

                    <td>
                      {alert.relatedService?.name || "Unknown Service"}
                    </td>

                    <td>
                      <span className={getSeverityClass(alert.severity)}>
                        {alert.severity}
                      </span>
                    </td>

                    <td>{alert.category}</td>

                    <td>
                      <span className={getStatusClass(alert.status)}>
                        {alert.status}
                      </span>
                    </td>

                    <td>{formatDate(alert.createdAt)}</td>

                    <td>
  {isAdmin ? (
    <div className="alert-actions">
      <button
        className="edit-btn"
        onClick={() => handleEdit(alert)}
      >
        Edit
      </button>

      <button
        className="delete-btn"
        onClick={() => handleDelete(alert._id)}
      >
        Delete
      </button>
    </div>
  ) : (
    <span className="guest-view-label">View only</span>
  )}
</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="alert-count">
          Showing {filteredAlerts.length} of {totalAlerts} alerts
        </div>
      </section>

      {/* Create / Edit modal */}
      {isAdmin && showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="service-modal alert-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">ALERT MANAGEMENT</p>
                <h2>
                  {editingId ? "Edit Alert" : "Create New Alert"}
                </h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Alert Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter alert title"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the alert..."
                  rows="3"
                  required
                />
              </div>

              <div className="form-group">
                <label>Related Service *</label>
                <select
                  name="relatedService"
                  value={form.relatedService}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a service</option>

                  {services.map((service) => (
                    <option key={service._id} value={service._id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Severity *</label>
                  <select
                    name="severity"
                    value={form.severity}
                    onChange={handleChange}
                    required
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Performance">Performance</option>
                    <option value="Security">Security</option>
                    <option value="Availability">Availability</option>
                    <option value="Deployment">Deployment</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Status *</label>
                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                >
                  <option value="New">New</option>
                  <option value="Acknowledged">Acknowledged</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="service-add-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Alert"
                    : "Create Alert"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Alerts;
