
import { useEffect, useMemo, useState } from "react";
import {
  getIncidents,
  createIncident,
  updateIncident,
  deleteIncident,
  getServices,
} from "../services/api";

import "../App.css";

const initialForm = {
  title: "",
  description: "",
  affectedService: "",
  severity: "Medium",
  priority: "P3",
  status: "Open",
  assignedEngineer: "",
  resolutionNotes: "",
};

function Incidents({ onDataChange, isAdmin = false }) {
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Fetch incidents and services
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [incidentResponse, serviceResponse] = await Promise.all([
        getIncidents(),
        getServices(),
      ]);

      setIncidents(incidentResponse.data.data || []);
      setServices(serviceResponse.data.data || []);
    } catch (err) {
      console.error("Incident loading error:", err);
      setError("Unable to load incidents. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Incident statistics
  const totalIncidents = incidents.length;

  const openIncidents = incidents.filter(
    (incident) => incident.status === "Open"
  ).length;

  const investigatingIncidents = incidents.filter(
    (incident) => incident.status === "Investigating"
  ).length;

  const criticalIncidents = incidents.filter(
    (incident) => incident.severity === "Critical"
  ).length;

  // Search and filters
  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        incident.title?.toLowerCase().includes(searchValue) ||
        incident.description?.toLowerCase().includes(searchValue) ||
        incident.assignedEngineer?.toLowerCase().includes(searchValue) ||
        incident.affectedService?.name?.toLowerCase().includes(searchValue);

      const matchesSeverity =
        severityFilter === "All" ||
        incident.severity === severityFilter;

      const matchesStatus =
        statusFilter === "All" ||
        incident.status === statusFilter;

      return matchesSearch && matchesSeverity && matchesStatus;
    });
  }, [incidents, search, severityFilter, statusFilter]);

  // Open add form
  const handleAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  // Open edit form
  const handleEdit = (incident) => {
    setEditingId(incident._id);

    setForm({
      title: incident.title || "",
      description: incident.description || "",
      affectedService:
        incident.affectedService?._id || incident.affectedService || "",
      severity: incident.severity || "Medium",
      priority: incident.priority || "P3",
      status: incident.status || "Open",
      assignedEngineer: incident.assignedEngineer || "",
      resolutionNotes: incident.resolutionNotes || "",
    });

    setError("");
    setShowModal(true);
  };

  // Handle input changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update incident
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        resolvedAt:
          form.status === "Resolved"
            ? incidents.find((item) => item._id === editingId)?.resolvedAt ||
              new Date().toISOString()
            : null,
      };

      if (editingId) {
        await updateIncident(editingId, payload);
      } else {
        await createIncident(payload);
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingId(null);

      await loadData();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      console.error("Incident save error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to save incident. Please check the required fields."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete incident
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this incident?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteIncident(id);

      await loadData();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      console.error("Incident delete error:", err);
      setError(
        err.response?.data?.message || "Unable to delete incident."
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

  return (
    <div className="incidents-page">
      {/* Page heading */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE / INCIDENTS</p>
          <h1>Incident Management</h1>
          <p className="subtitle">
            Track, investigate and resolve operational incidents.
          </p>
        </div>

        {isAdmin && (
  <button className="service-add-btn" onClick={handleAdd}>
    + Create Incident
  </button>
)}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Statistics */}
      <div className="incident-summary">
        <div className="incident-summary-card">
          <span>Total Incidents</span>
          <h2>{totalIncidents}</h2>
        </div>

        <div className="incident-summary-card">
          <span>Open</span>
          <h2>{openIncidents}</h2>
        </div>

        <div className="incident-summary-card">
          <span>Investigating</span>
          <h2>{investigatingIncidents}</h2>
        </div>

        <div className="incident-summary-card">
          <span>Critical</span>
          <h2>{criticalIncidents}</h2>
        </div>
      </div>

      {/* Incident table */}
      <section className="panel incident-directory">
        <div className="incident-toolbar">
          <input
            type="text"
            placeholder="Search incidents, services or engineers..."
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
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>

          <button className="refresh-btn" onClick={loadData}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="loading">Loading incidents...</p>
        ) : filteredIncidents.length === 0 ? (
          <p className="empty-state">No incidents found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="incident-table">
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Affected Service</th>
                  <th>Severity</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assigned Engineer</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map((incident) => (
                  <tr key={incident._id}>
                    <td>
                      <strong>{incident.title}</strong>
                      <small>{incident.description}</small>
                    </td>

                    <td>
                      {incident.affectedService?.name || "Unknown Service"}
                    </td>

                    <td>
                      <span className={getSeverityClass(incident.severity)}>
                        {incident.severity}
                      </span>
                    </td>

                    <td>{incident.priority}</td>

                    <td>
                      <span className={getStatusClass(incident.status)}>
                        {incident.status}
                      </span>
                    </td>

                    <td>{incident.assignedEngineer}</td>

                    <td>
  {isAdmin ? (
    <div className="incident-actions">
      <button
        className="edit-btn"
        onClick={() => handleEdit(incident)}
      >
        Edit
      </button>

      <button
        className="delete-btn"
        onClick={() => handleDelete(incident._id)}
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

        <div className="incident-count">
          Showing {filteredIncidents.length} of {totalIncidents} incidents
        </div>
      </section>

      {/* Add / Edit Modal */}
      {isAdmin && showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="service-modal incident-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">INCIDENT MANAGEMENT</p>
                <h2>
                  {editingId ? "Edit Incident" : "Create New Incident"}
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
                <label>Incident Title *</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter incident title"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the incident..."
                  rows="3"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Affected Service *</label>
                  <select
                    name="affectedService"
                    value={form.affectedService}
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

                <div className="form-group">
                  <label>Assigned Engineer *</label>
                  <input
                    name="assignedEngineer"
                    value={form.assignedEngineer}
                    onChange={handleChange}
                    placeholder="Engineer name"
                    required
                  />
                </div>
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
                  <label>Priority *</label>
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    required
                  >
                    <option value="P1">P1</option>
                    <option value="P2">P2</option>
                    <option value="P3">P3</option>
                    <option value="P4">P4</option>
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
                  <option value="Open">Open</option>
                  <option value="Acknowledged">Acknowledged</option>
                  <option value="Investigating">Investigating</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>

              <div className="form-group">
                <label>Resolution Notes</label>
                <textarea
                  name="resolutionNotes"
                  value={form.resolutionNotes}
                  onChange={handleChange}
                  placeholder="Add resolution details if available..."
                  rows="3"
                />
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
                    ? "Update Incident"
                    : "Create Incident"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Incidents;
