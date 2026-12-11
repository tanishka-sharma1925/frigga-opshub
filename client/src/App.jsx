import { useEffect, useMemo, useState } from "react";
import {
  Activity as ActivityIcon,
  ArrowUpRight,
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RefreshCw,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Siren,
  Zap,
  Workflow,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import Activity from "./pages/Activity";
import Alerts from "./pages/Alerts";
import Deployments from "./pages/Deployments";
import Incidents from "./pages/Incidents";
import Services from "./pages/Services";
import Login from "./pages/Login";

import {
  getServices,
  getIncidents,
  getDeployments,
  getAlerts,
  getActivities,
} from "./services/api";

import "./App.css";
import "./theme.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Services", icon: Server },
  { name: "Incidents", icon: Siren },
  { name: "Deployments", icon: Package },
  { name: "Alerts", icon: Bell },
  { name: "Activity", icon: ActivityIcon },
  { name: "Settings", icon: Settings },
];

const chartColors = ["#2563eb", "#06b6d4", "#f59e0b", "#ef4444"];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  // Get the saved user
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("opshub_user") || "null"
      );
    } catch {
      return null;
    }
  });

  // Support both admin login and guest login after refresh
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token =
      localStorage.getItem("opshub_token") ||
      sessionStorage.getItem("opshub_token");

    let storedUser = null;

    try {
      storedUser = JSON.parse(
        localStorage.getItem("opshub_user") || "null"
      );
    } catch {
      storedUser = null;
    }

    return Boolean(token || storedUser?.role === "guest");
  });

  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load dashboard data
  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const results = await Promise.all([
        getServices(),
        getIncidents(),
        getDeployments(),
        getAlerts(),
        getActivities(),
      ]);

      setServices(results[0].data.data || []);
      setIncidents(results[1].data.data || []);
      setDeployments(results[2].data.data || []);
      setAlerts(results[3].data.data || []);
      setActivities(results[4].data.data || []);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        "Unable to load dashboard data. Check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load data only after login
  useEffect(() => {
    if (isAuthenticated) {
      loadDashboard();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  // Dashboard calculations
  const healthyServices = services.filter(
    (service) => service.healthStatus === "Healthy"
  ).length;

  const openIncidents = incidents.filter(
    (incident) => incident.status !== "Resolved"
  ).length;

  const activeDeployments = deployments.filter(
    (deployment) => deployment.status === "In Progress"
  ).length;

  const activeAlerts = alerts.filter(
    (alert) => alert.status !== "Resolved"
  ).length;

  const stats = [
    {
      title: "Total Services",
      value: services.length,
      detail: `${healthyServices} healthy services`,
      icon: Server,
      color: "blue",
    },
    {
      title: "Open Incidents",
      value: openIncidents,
      detail: "Requires attention",
      icon: Siren,
      color: "red",
    },
    {
      title: "Active Deployments",
      value: activeDeployments,
      detail: "Currently in progress",
      icon: Package,
      color: "purple",
    },
    {
      title: "Active Alerts",
      value: activeAlerts,
      detail: "Unresolved alerts",
      icon: Bell,
      color: "orange",
    },
  ];

  // Service health chart data
  const serviceHealthData = useMemo(() => {
    const statuses = ["Healthy", "Degraded", "Critical"];

    return statuses.map((status) => ({
      name: status,
      value: services.filter(
        (service) => service.healthStatus === status
      ).length,
    }));
  }, [services]);

  // Deployment chart data
  const deploymentData = useMemo(() => {
    const statuses = [
      "Successful",
      "Failed",
      "In Progress",
      "Rolled Back",
    ];

    return statuses.map((status) => ({
      name: status,
      value: deployments.filter(
        (deployment) => deployment.status === status
      ).length,
    }));
  }, [deployments]);

  // Search navigation
  const handleSearchKey = (e) => {
    if (e.key !== "Enter" || !search.trim()) return;

    const match = navigation.find((item) =>
      item.name.toLowerCase().includes(search.trim().toLowerCase())
    );

    if (match) navigate(match.name);
  };

  // Status styling
  const getStatusClass = (status) => {
    const value = (status || "")
      .toLowerCase()
      .replaceAll(" ", "-");

    return `status status-${value}`;
  };

  // Date formatting
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Navigation
  const navigate = (page) => {
    setActivePage(page);
    setSidebarOpen(false);
    setSearch("");
  };

  // Login handler
  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    setActivePage("Dashboard");
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("opshub_token");
    sessionStorage.removeItem("opshub_token");
    localStorage.removeItem("opshub_user");

    setCurrentUser(null);
    setIsAuthenticated(false);
    setActivePage("Dashboard");

    setServices([]);
    setIncidents([]);
    setDeployments([]);
    setAlerts([]);
    setActivities([]);

    setError("");
  };

  // Dashboard overview
  const renderOverview = () => (
    <>
      <div className="si-page-head">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your operations overview.</p>
        </div>

        <button
          className="primary-outline-btn"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw
            size={15}
            className={loading ? "spin" : ""}
          />
          Refresh data
        </button>
      </div>

      {loading ? (
        <div className="loading">
          Loading operational data...
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="si-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div className="si-stat" key={stat.title}>
                  <div className="si-stat-top">
                    <p className="si-stat-title">
                      {stat.title}
                    </p>

                    <div className={`si-stat-icon ${stat.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <h2 className={`si-stat-value ${stat.color}`}>
                    {stat.value}
                  </h2>

                  <p className={`si-stat-detail ${stat.color}`}>
                    {stat.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="dashboard-grid">
            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Service health</h3>
                  <p>
                    Current infrastructure health distribution
                  </p>
                </div>

                <span className="panel-icon">
                  <ShieldCheck size={19} />
                </span>
              </div>

              {services.length === 0 ? (
                <p className="empty-state">
                  Add services to view health statistics.
                </p>
              ) : (
                <div className="health-chart-layout">
                  <div className="health-chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={serviceHealthData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={65}
                          outerRadius={90}
                          paddingAngle={4}
                          stroke="none"
                        >
                          {serviceHealthData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={chartColors[index]}
                            />
                          ))}
                        </Pie>

                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="chart-center-label">
                      <strong>{services.length}</strong>
                      <span>Services</span>
                    </div>
                  </div>

                  <div className="chart-legend">
                    {serviceHealthData.map((item, index) => (
                      <div className="legend-item" key={item.name}>
                        <span
                          className="legend-dot"
                          style={{
                            background: chartColors[index],
                          }}
                        />

                        <span>{item.name}</span>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section className="panel chart-panel">
              <div className="panel-heading">
                <div>
                  <h3>Deployment overview</h3>
                  <p>
                    Deployment status across your workspace
                  </p>
                </div>

                <span className="panel-icon purple">
                  <Zap size={19} />
                </span>
              </div>

              {deployments.length === 0 ? (
                <p className="empty-state">
                  No deployment records available.
                </p>
              ) : (
                <div className="deployment-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={deploymentData}
                      margin={{
                        top: 10,
                        right: 8,
                        left: -20,
                        bottom: 0,
                      }}
                    >
                      <defs>
                        <linearGradient
                          id="deploymentGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#2563eb"
                            stopOpacity={0.22}
                          />

                          <stop
                            offset="95%"
                            stopColor="#2563eb"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e8edf5"
                      />

                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        fill="url(#deploymentGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          {/* Services and Incidents */}
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Service directory</h3>
                  <p>Monitor your registered services</p>
                </div>

                <button
                  className="text-link"
                  onClick={() => navigate("Services")}
                >
                  View all <ArrowUpRight size={14} />
                </button>
              </div>

              {services.length === 0 ? (
                <p className="empty-state">
                  No services available.
                </p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Service</th>
                        <th>Environment</th>
                        <th>Health</th>
                      </tr>
                    </thead>

                    <tbody>
                      {services.slice(0, 5).map((service) => (
                        <tr key={service._id}>
                          <td>
                            <strong>{service.name}</strong>
                            <small>{service.owner}</small>
                          </td>

                          <td>{service.environment}</td>

                          <td>
                            <span
                              className={getStatusClass(
                                service.healthStatus
                              )}
                            >
                              {service.healthStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent incidents</h3>
                  <p>Latest operational issues</p>
                </div>

                <button
                  className="text-link"
                  onClick={() => navigate("Incidents")}
                >
                  View all <ArrowUpRight size={14} />
                </button>
              </div>

              {incidents.length === 0 ? (
                <p className="empty-state">
                  No incidents reported.
                </p>
              ) : (
                <div className="incident-list">
                  {incidents.slice(0, 5).map((incident) => (
                    <div
                      className="incident-item"
                      key={incident._id}
                    >
                      <div className="incident-indicator" />

                      <div className="incident-info">
                        <strong>{incident.title}</strong>

                        <small>
                          {incident.severity} ·{" "}
                          {incident.assignedEngineer || "Unassigned"}
                        </small>
                      </div>

                      <span className={getStatusClass(incident.status)}>
                        {incident.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Deployments and Activity */}
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent deployments</h3>
                  <p>Latest deployment activity</p>
                </div>

                <button
                  className="text-link"
                  onClick={() => navigate("Deployments")}
                >
                  View all <ArrowUpRight size={14} />
                </button>
              </div>

              {deployments.length === 0 ? (
                <p className="empty-state">
                  No deployments available.
                </p>
              ) : (
                deployments.slice(0, 4).map((deployment) => (
                  <div
                    className="simple-list-item"
                    key={deployment._id}
                  >
                    <div>
                      <strong>
                        Version {deployment.version}
                      </strong>

                      <small>
                        {deployment.environment} ·{" "}
                        {deployment.deployedBy}
                      </small>
                    </div>

                    <span className={getStatusClass(deployment.status)}>
                      {deployment.status}
                    </span>
                  </div>
                ))
              )}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent activity</h3>
                  <p>Latest workspace updates</p>
                </div>

                <button
                  className="text-link"
                  onClick={() => navigate("Activity")}
                >
                  View all <ArrowUpRight size={14} />
                </button>
              </div>

              {activities.length === 0 ? (
                <p className="empty-state">
                  No recent activities.
                </p>
              ) : (
                activities.slice(0, 5).map((activity) => (
                  <div
                    className="simple-list-item"
                    key={activity._id}
                  >
                    <div>
                      <strong>{activity.title}</strong>

                      <small>
                        {activity.category} ·{" "}
                        {formatDate(activity.createdAt)}
                      </small>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>
        </>
      )}
    </>
  );

  // Settings page
  const renderSettings = () => (
    <div className="page-heading">
      <div>
        <div className="eyebrow">
          MANAGEMENT / SETTINGS
        </div>

        <h1>Settings</h1>

        <p className="subtitle">
          Workspace configuration will be available here.
        </p>
      </div>
    </div>
  );

  // Show login page when user is logged out
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="si-app">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <button
          className="si-overlay"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`si-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="si-brand">
          <div className="si-brand-logo">
            <Workflow size={25} strokeWidth={2.2} />
          </div>

          <div className="si-brand-text">
            <h1>
              Frigga <span>OpsHub</span>
            </h1>

            <p>OPERATIONS ANALYTICS</p>
          </div>
        </div>

        <nav className="si-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`si-nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => navigate(item.name)}
              >
                <Icon size={20} strokeWidth={1.8} />

                <span>{item.name}</span>

                {item.name === "Incidents" && openIncidents > 0 && (
                  <span className="si-nav-count">
                    {openIncidents}
                  </span>
                )}

                {item.name === "Alerts" && activeAlerts > 0 && (
                  <span className="si-nav-count">
                    {activeAlerts}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="si-sidebar-footer">
          <button
            className="si-nav-item si-logout"
            onClick={handleLogout}
          >
            <LogOut size={20} strokeWidth={1.8} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="si-main">
        {/* Topbar */}
        <header className="si-topbar">
          <button
            className="si-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className="si-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKey}
            />
          </div>

          <div className="si-topbar-right">
            <button
              className="si-bell"
              title="Alerts"
              onClick={() => navigate("Alerts")}
            >
              <Bell size={22} />

              {activeAlerts > 0 && (
                <span className="si-bell-dot" />
              )}
            </button>

            {/* User profile */}
            <button
              className="si-user"
              onClick={() => navigate("Settings")}
            >
              <div className="si-avatar">
                {(currentUser?.name || "Guest User")
                  .split(" ")
                  .map((word) => word[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

              <div className="si-user-text">
                <strong>
                  {currentUser?.name || "Guest User"}
                </strong>

                <small>
                  {currentUser?.role === "admin"
                    ? "Administrator"
                    : "Guest Access"}
                </small>
              </div>

              <ChevronDown size={18} />
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="si-content">
          {error && (
            <div className="error-banner">
              {error}
            </div>
          )}

          {activePage === "Dashboard" ? (
            renderOverview()
          ) : activePage === "Services" ? (
            <Services
              onDataChange={loadDashboard}
              isAdmin={currentUser?.role === "admin"}
            />
          ) : activePage === "Incidents" ? (
            <Incidents
              onDataChange={loadDashboard}
              isAdmin={currentUser?.role === "admin"}
            />
          ) : activePage === "Deployments" ? (
            <Deployments
              onDataChange={loadDashboard}
              isAdmin={currentUser?.role === "admin"}
            />
          ) : activePage === "Alerts" ? (
            <Alerts
              onDataChange={loadDashboard}
              isAdmin={currentUser?.role === "admin"}
            />
          ) : activePage === "Activity" ? (
            <Activity />
          ) : (
            renderSettings()
          )}
        </div>

        {/* Footer */}
        <footer className="si-footer">
          <span>© 2026 Frigga OpsHub</span>
          <span>Built for operational excellence.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;