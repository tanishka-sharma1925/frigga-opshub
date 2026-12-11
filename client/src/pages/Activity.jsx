
import { useEffect, useMemo, useState } from "react";
import { getActivities } from "../services/api";

function Activity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const loadActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getActivities();

      const records = Array.isArray(response.data)
        ? response.data
        : response.data?.data;

      setActivities(Array.isArray(records) ? records : []);
    } catch (err) {
      console.error("Activity loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load activities. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const matchesCategory =
        categoryFilter === "All" ||
        activity.category === categoryFilter;

      const searchText = search.toLowerCase();

      const matchesSearch = [
        activity.title,
        activity.description,
        activity.category,
      ].some((value) =>
        value?.toLowerCase().includes(searchText)
      );

      return matchesCategory && matchesSearch;
    });
  }, [activities, categoryFilter, search]);

  const getRelatedEntity = (activity) => {
    const entity = activity.relatedEntity;

    if (!entity) return "Related record unavailable";

    return (
      entity.name ||
      entity.title ||
      entity.version ||
      entity._id ||
      "Related record"
    );
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const categories = ["Service", "Incident", "Deployment", "Alert"];

  return (
    <div className="activity-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">WORKSPACE / ACTIVITY</p>
          <h1>Activity Log</h1>
          <p className="subtitle">
            Track recent events and changes across your infrastructure.
          </p>
        </div>

        <button className="refresh-btn" onClick={loadActivities}>
          ↻ Refresh
        </button>
      </div>

      <div className="activity-summary">
        <div className="activity-summary-card">
          <span>Total Activities</span>
          <h2>{activities.length}</h2>
        </div>

        {categories.map((category) => (
          <div className="activity-summary-card" key={category}>
            <span>{category} Events</span>
            <h2>
              {activities.filter((a) => a.category === category).length}
            </h2>
          </div>
        ))}
      </div>

      <div className="activity-directory">
        <div className="activity-toolbar">
          <input
            type="text"
            placeholder="Search activities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option value={category} key={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="activity-empty">Loading activities...</div>
        ) : error ? (
          <div className="activity-empty">{error}</div>
        ) : filteredActivities.length === 0 ? (
          <div className="activity-empty">
            <h3>No activities found</h3>
            <p>
              Activities will appear here as platform events are recorded.
            </p>
          </div>
        ) : (
          <div className="activity-feed">
            {filteredActivities.map((activity) => (
              <div className="activity-item" key={activity._id}>
                <div
                  className={`activity-marker ${
                    activity.category?.toLowerCase()
                  }`}
                />

                <div className="activity-content">
                  <div className="activity-meta">
                    <span className="activity-category">
                      {activity.category}
                    </span>

                    <span className="activity-date">
                      {formatDate(activity.createdAt)}
                    </span>
                  </div>

                  <h3>{activity.title}</h3>
                  <p>{activity.description}</p>

                  <div className="activity-related">
                    <span>Related {activity.entityModel}:</span>
                    <strong>{getRelatedEntity(activity)}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Activity;
