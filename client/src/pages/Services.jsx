
import { useEffect, useMemo, useState } from "react";
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from "../services/api";

const emptyForm = {
  name: "",
  description: "",
  owner: "",
  environment: "Development",
  healthStatus: "Healthy",
  technologyStack: "",
  repositoryUrl: "",
};

function Services({ onDataChange, isAdmin = false }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [environmentFilter, setEnvironmentFilter] = useState("All");
  const [healthFilter, setHealthFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadServices = async () => {
    try {
      setLoading(true);
      const response = await getServices();
      setServices(response.data.data || []);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load services.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesSearch = [
        service.name,
        service.owner,
        service.description,
        ...(service.technologyStack || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesEnvironment =
        environmentFilter === "All" ||
        service.environment === environmentFilter;

      const matchesHealth =
        healthFilter === "All" ||
        service.healthStatus === healthFilter;

      return matchesSearch && matchesEnvironment && matchesHealth;
    });
  }, [services, search, environmentFilter, healthFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (service) => {
    setEditingId(service._id);

    setForm({
      name: service.name,
      description: service.description,
      owner: service.owner,
      environment: service.environment,
      healthStatus: service.healthStatus,
      technologyStack: (service.technologyStack || []).join(", "),
      repositoryUrl: service.repositoryUrl || "",
    });

    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        technologyStack: form.technologyStack
          .split(",")
          .map((technology) => technology.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await updateService(editingId, payload);
      } else {
        await createService(payload);
      }

      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadServices();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save service."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${name}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteService(id);
      await loadServices();

      if (onDataChange) {
        await onDataChange();
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete service."
      );
    }
  };

  const statusClass = (status) =>
    `status status-${(status || "").toLowerCase()}`;

  return (
    <div className="services-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE / SERVICES</p>
          <h1>Services</h1>
          <p className="subtitle">
            Manage and monitor all your registered services.
          </p>
        </div>

        {isAdmin && (
  <button className="service-add-btn" onClick={openAddModal}>
    + Add Service
  </button>
)}
      </div>

      <div className="service-summary">
        <div className="service-summary-card">
          <span>Total Services</span>
          <strong>{services.length}</strong>
        </div>

        <div className="service-summary-card">
          <span>Healthy</span>
          <strong>
            {services.filter((s) => s.healthStatus === "Healthy").length}
          </strong>
        </div>

        <div className="service-summary-card">
          <span>Degraded</span>
          <strong>
            {services.filter((s) => s.healthStatus === "Degraded").length}
          </strong>
        </div>

        <div className="service-summary-card">
          <span>Critical</span>
          <strong>
            {services.filter((s) => s.healthStatus === "Critical").length}
          </strong>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <section className="panel service-directory">
        <div className="service-toolbar">
          <input
            type="text"
            placeholder="Search services, owners or technologies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={environmentFilter}
            onChange={(e) => setEnvironmentFilter(e.target.value)}
          >
            <option value="All">All Environments</option>
            <option value="Development">Development</option>
            <option value="Staging">Staging</option>
            <option value="Production">Production</option>
          </select>

          <select
            value={healthFilter}
            onChange={(e) => setHealthFilter(e.target.value)}
          >
            <option value="All">All Health Statuses</option>
            <option value="Healthy">Healthy</option>
            <option value="Degraded">Degraded</option>
            <option value="Critical">Critical</option>
          </select>

          <button className="refresh-btn" onClick={loadServices}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="loading">Loading services...</p>
        ) : filteredServices.length === 0 ? (
          <p className="empty-state">No matching services found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Owner</th>
                  <th>Environment</th>
                  <th>Health</th>
                  <th>Technology Stack</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredServices.map((service) => (
                  <tr key={service._id}>
                    <td>
                      <strong>{service.name}</strong>
                      <small>{service.description}</small>
                    </td>

                    <td>{service.owner}</td>
                    <td>{service.environment}</td>

                    <td>
                      <span className={statusClass(service.healthStatus)}>
                        {service.healthStatus}
                      </span>
                    </td>

                    <td>
                      <div className="tech-tags">
                        {(service.technologyStack || []).map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                    </td>

                    <td>
  {isAdmin ? (
    <div className="service-actions">
      <button
        className="edit-btn"
        onClick={() => openEditModal(service)}
      >
        Edit
      </button>

      <button
        className="delete-btn"
        onClick={() => handleDelete(service._id, service.name)}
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
      </section>

      {isAdmin && showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="service-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>
                  {editingId ? "Edit Service" : "Add New Service"}
                </h2>
                <p>Enter the service details below.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setShowModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Service Name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Payment Gateway"
                  required
                />
              </label>

              <label>
                Description *
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the service..."
                  required
                />
              </label>

              <label>
                Owner *
                <input
                  name="owner"
                  value={form.owner}
                  onChange={handleChange}
                  placeholder="e.g. Backend Engineering"
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  Environment *
                  <select
                    name="environment"
                    value={form.environment}
                    onChange={handleChange}
                  >
                    <option>Development</option>
                    <option>Staging</option>
                    <option>Production</option>
                  </select>
                </label>

                <label>
                  Health Status
                  <select
                    name="healthStatus"
                    value={form.healthStatus}
                    onChange={handleChange}
                  >
                    <option>Healthy</option>
                    <option>Degraded</option>
                    <option>Critical</option>
                  </select>
                </label>
              </div>

              <label>
                Technology Stack
                <input
                  name="technologyStack"
                  value={form.technologyStack}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB"
                />
                <small>Separate technologies using commas.</small>
              </label>

              <label>
                Repository URL
                <input
                  type="url"
                  name="repositoryUrl"
                  value={form.repositoryUrl}
                  onChange={handleChange}
                  placeholder="https://github.com/username/repository"
                />
              </label>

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
                      ? "Save Changes"
                      : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Services;
