
import { useEffect, useMemo, useState } from "react";
import {
  getDeployments,
  createDeployment,
  updateDeployment,
  deleteDeployment,
  getServices,
} from "../services/api";

import "../App.css";

const initialForm = {
  service: "",
  version: "",
  environment: "Development",
  status: "In Progress",
  deployedBy: "",
  commitIdentifier: "",
  deploymentNotes: "",
};

function Deployments({ onDataChange, isAdmin = false }) {
  const [deployments, setDeployments] = useState([]);
  const [services, setServices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [environmentFilter, setEnvironmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Load deployments and services
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [deploymentResponse, serviceResponse] = await Promise.all([
        getDeployments(),
        getServices(),
      ]);

      setDeployments(deploymentResponse.data.data || []);
      setServices(serviceResponse.data.data || []);
    } catch (err) {
      console.error("Deployment loading error:", err);
      setError("Unable to load deployments. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Statistics
  const totalDeployments = deployments.length;

  const successfulDeployments = deployments.filter(
    (deployment) => deployment.status === "Successful"
  ).length;

  const failedDeployments = deployments.filter(
    (deployment) => deployment.status === "Failed"
  ).length;

  const inProgressDeployments = deployments.filter(
    (deployment) => deployment.status === "In Progress"
  ).length;

  // Search and filters
  const filteredDeployments = useMemo(() => {
    return deployments.filter((deployment) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        deployment.version?.toLowerCase().includes(searchValue) ||
        deployment.deployedBy?.toLowerCase().includes(searchValue) ||
        deployment.service?.name?.toLowerCase().includes(searchValue) ||
        deployment.commitIdentifier?.toLowerCase().includes(searchValue);

      const matchesEnvironment =
        environmentFilter === "All" ||
        deployment.environment === environmentFilter;

      const matchesStatus =
        statusFilter === "All" ||
        deployment.status === statusFilter;

      return matchesSearch && matchesEnvironment && matchesStatus;
    });
  }, [deployments, search, environmentFilter, statusFilter]);

  // Open create modal
  const handleAdd = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setShowModal(true);
  };

  // Open edit modal
  const handleEdit = (deployment) => {
    setEditingId(deployment._id);

    setForm({
      service: deployment.service?._id || deployment.service || "",
      version: deployment.version || "",
      environment: deployment.environment || "Development",
      status: deployment.status || "In Progress",
      deployedBy: deployment.deployedBy || "",
      commitIdentifier: deployment.commitIdentifier || "",
      deploymentNotes: deployment.deploymentNotes || "",
    });

    setError("");
    setShowModal(true);
  };

  // Form changes
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update deployment
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await updateDeployment(editingId, form);
      } else {
        await createDeployment(form);
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingId(null);

      await loadData();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      console.error("Deployment save error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to save deployment. Check the required fields."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete deployment
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this deployment?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteDeployment(id);

      await loadData();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      console.error("Deployment delete error:", err);
      setError(
        err.response?.data?.message || "Unable to delete deployment."
      );
    }
  };

  // Status classes
  const getStatusClass = (status) => {
    return `status status-${(status || "")
      .toLowerCase()
      .replaceAll(" ", "-")}`;
  };

  // Format date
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
    <div className="deployments-page">
      {/* Heading */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE / DEPLOYMENTS</p>
          <h1>Deployment Management</h1>
          <p className="subtitle">
            Track releases, deployment history and application versions.
          </p>
        </div>

        {isAdmin && (
  <button className="service-add-btn" onClick={handleAdd}>
    + New Deployment
  </button>
)}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Statistics */}
      <div className="deployment-summary">
        <div className="deployment-summary-card">
          <span>Total Deployments</span>
          <h2>{totalDeployments}</h2>
        </div>

        <div className="deployment-summary-card">
          <span>Successful</span>
          <h2>{successfulDeployments}</h2>
        </div>

        <div className="deployment-summary-card">
          <span>Failed</span>
          <h2>{failedDeployments}</h2>
        </div>

        <div className="deployment-summary-card">
          <span>In Progress</span>
          <h2>{inProgressDeployments}</h2>
        </div>
      </div>

      {/* Deployment table */}
      <section className="panel deployment-directory">
        <div className="deployment-toolbar">
          <input
            type="text"
            placeholder="Search version, service, engineer or commit..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={environmentFilter}
            onChange={(event) => setEnvironmentFilter(event.target.value)}
          >
            <option value="All">All Environments</option>
            <option value="Development">Development</option>
            <option value="Staging">Staging</option>
            <option value="Production">Production</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Successful">Successful</option>
            <option value="Failed">Failed</option>
            <option value="In Progress">In Progress</option>
            <option value="Rolled Back">Rolled Back</option>
          </select>

          <button className="refresh-btn" onClick={loadData}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="loading">Loading deployments...</p>
        ) : filteredDeployments.length === 0 ? (
          <p className="empty-state">No deployments found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="deployment-table">
              <thead>
                <tr>
                  <th>Service / Version</th>
                  <th>Environment</th>
                  <th>Status</th>
                  <th>Deployed By</th>
                  <th>Commit ID</th>
                  <th>Deployment Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDeployments.map((deployment) => (
                  <tr key={deployment._id}>
                    <td>
                      <strong>
                        {deployment.service?.name || "Unknown Service"}
                      </strong>
                      <small>Version {deployment.version}</small>
                    </td>

                    <td>{deployment.environment}</td>

                    <td>
                      <span className={getStatusClass(deployment.status)}>
                        {deployment.status}
                      </span>
                    </td>

                    <td>{deployment.deployedBy}</td>

                    <td>
                      {deployment.commitIdentifier || "—"}
                    </td>

                    <td>{formatDate(deployment.createdAt)}</td>

                    <td>
  {isAdmin ? (
    <div className="deployment-actions">
      <button
        className="edit-btn"
        onClick={() => handleEdit(deployment)}
      >
        Edit
      </button>

      <button
        className="delete-btn"
        onClick={() => handleDelete(deployment._id)}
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

        <div className="deployment-count">
          Showing {filteredDeployments.length} of {totalDeployments} deployments
        </div>
      </section>

      {/* Create / Edit Modal */}
      {isAdmin && showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="service-modal deployment-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <p className="eyebrow">DEPLOYMENT MANAGEMENT</p>
                <h2>
                  {editingId ? "Edit Deployment" : "Create New Deployment"}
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
              <div className="form-row">
                <div className="form-group">
                  <label>Service *</label>
                  <select
                    name="service"
                    value={form.service}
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
                  <label>Version *</label>
                  <input
                    name="version"
                    value={form.version}
                    onChange={handleChange}
                    placeholder="e.g. v1.2.0"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Environment *</label>
                  <select
                    name="environment"
                    value={form.environment}
                    onChange={handleChange}
                    required
                  >
                    <option value="Development">Development</option>
                    <option value="Staging">Staging</option>
                    <option value="Production">Production</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status *</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="In Progress">In Progress</option>
                    <option value="Successful">Successful</option>
                    <option value="Failed">Failed</option>
                    <option value="Rolled Back">Rolled Back</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Deployed By *</label>
                <input
                  name="deployedBy"
                  value={form.deployedBy}
                  onChange={handleChange}
                  placeholder="Engineer name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Commit Identifier</label>
                <input
                  name="commitIdentifier"
                  value={form.commitIdentifier}
                  onChange={handleChange}
                  placeholder="e.g. a1b2c3d"
                />
              </div>

              <div className="form-group">
                <label>Deployment Notes</label>
                <textarea
                  name="deploymentNotes"
                  value={form.deploymentNotes}
                  onChange={handleChange}
                  placeholder="Add deployment details..."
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
                    ? "Update Deployment"
                    : "Create Deployment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Deployments;
