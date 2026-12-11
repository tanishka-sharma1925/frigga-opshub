
import { useState } from "react";
import {
  Workflow,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  UserRound
} from "lucide-react";
import { loginUser } from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [guestName, setGuestName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser({ email, password });
      const { token, user } = response.data;

      if (rememberMe) {
        localStorage.setItem("opshub_token", token);
        sessionStorage.removeItem("opshub_token");
      } else {
        sessionStorage.setItem("opshub_token", token);
        localStorage.removeItem("opshub_token");
      }

      localStorage.setItem("opshub_user", JSON.stringify(user));
      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    localStorage.removeItem("opshub_token");
    sessionStorage.removeItem("opshub_token");

    const guestUser = {
      name: guestName.trim() || "Guest User",
      email: "guest@friggaopshub.com",
      role: "guest"
    };

    localStorage.setItem("opshub_user", JSON.stringify(guestUser));
    onLogin(guestUser);
  };

  return (
    <div className="login-page">
      <div className="login-decoration login-decoration-one" />
      <div className="login-decoration login-decoration-two" />

      <div className="login-container">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Workflow size={28} />
          </div>
          <div>
            <h1>Frigga <span>OpsHub</span></h1>
            <p>OPERATIONS ANALYTICS</p>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-heading">
            <div className="login-icon">
              <ShieldCheck size={25} />
            </div>
            <h2>Welcome to OpsHub</h2>
            <p>Sign in or explore the operations dashboard as a guest.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="email">Administrator email</label>
              <div className="login-input-wrapper">
                <Mail size={18} />
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <div className="login-input-wrapper">
                <Lock size={18} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
            </div>

            {error && <div className="login-error">{error}</div>}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Admin Sign in"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <div className="login-field">
            <label htmlFor="guestName">Your name (optional)</label>
            <div className="login-input-wrapper">
              <UserRound size={18} />
              <input
                id="guestName"
                type="text"
                placeholder="Enter any name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
          </div>

          <button
            type="button"
            className="login-submit guest-submit"
            onClick={handleGuestLogin}
          >
            Explore as Guest
            <ArrowRight size={18} />
          </button>

          <div className="login-security">
            <ShieldCheck size={15} />
            <span>Guest access · No registration required</span>
          </div>
        </div>

        <div className="login-footer">
          © 2026 Frigga OpsHub. All rights reserved.
        </div>
      </div>
    </div>
  );
}

export default Login;
