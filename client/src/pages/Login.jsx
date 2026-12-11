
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
import { loginUser, registerUser } from "../services/api";
import "./Login.css";

function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [guestName, setGuestName] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (isRegistering) {
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
    }

    setLoading(true);

    try {
      if (isRegistering) {
        await registerUser({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password
        });

        setIsRegistering(false);
        setName("");
        setPassword("");
        setConfirmPassword("");
        setSuccess("Account created successfully! Please sign in.");

      } else {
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
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        (isRegistering
          ? "Unable to create account. Please try again."
          : "Unable to log in. Please try again.")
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

  const switchMode = (registering) => {
    setIsRegistering(registering);
    setError("");
    setSuccess("");
    setPassword("");
    setConfirmPassword("");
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

            <h2>
              {isRegistering ? "Create Your Account" : "Welcome to OpsHub"}
            </h2>

            <p>
              {isRegistering
                ? "Register as an administrator to access OpsHub."
                : "Sign in or explore the operations dashboard as a guest."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegistering && (
              <div className="login-field">
                <label htmlFor="name">Full name</label>
                <div className="login-input-wrapper">
                  <UserRound size={18} />
                  <input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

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
                  autoComplete="email"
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
                  minLength={isRegistering ? 8 : undefined}
                  autoComplete={isRegistering ? "new-password" : "current-password"}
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

            {isRegistering && (
              <div className="login-field">
                <label htmlFor="confirmPassword">Confirm password</label>
                <div className="login-input-wrapper">
                  <Lock size={18} />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {!isRegistering && (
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
            )}

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                style={{
                  color: "#16a34a",
                  fontSize: "13px",
                  marginBottom: "12px"
                }}
              >
                {success}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading
                ? (isRegistering ? "Creating account..." : "Signing in...")
                : (isRegistering ? "Create Account" : "Admin Sign in")}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <p style={{ textAlign: "center", fontSize: "13px" }}>
            {isRegistering
              ? "Already have an account?"
              : "New to OpsHub?"}
            {" "}
            <button
              type="button"
              onClick={() => switchMode(!isRegistering)}
              style={{
                background: "none",
                border: "none",
                color: "#38bdf8",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "13px"
              }}
            >
              {isRegistering ? "Sign in" : "Create an account"}
            </button>
          </p>

          {!isRegistering && (
            <>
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
            </>
          )}
        </div>

        <div className="login-footer">
          © 2026 Frigga OpsHub. All rights reserved.
        </div>
      </div>
    </div>
  );
}

export default Login;
