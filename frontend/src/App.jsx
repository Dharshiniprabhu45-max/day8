

import { useEffect, useState } from "react";
import "./index.css";

const API_URL = "http://localhost:5001/api";

function App() {
  const [page, setPage] = useState("login");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Member");

  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // SIGNUP
  const handleSignup = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
          role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed");
      }

      setMessage("Signup successful! Please login.");

      setPage("login");
      setName("");
      setEmail("");
      setPassword("");
      setRole("Member");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setToken(data.token);
      setUser(data.user);

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Navigate according to role
      if (data.user.role === "Admin") {
        setPage("admin");
      } else {
        setPage("member");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken("");
    setUser(null);
    setPage("login");
    setMessage("");
    setEmail("");
    setPassword("");
  };

  // LOGIN / SIGNUP PAGE
  if (page === "login" || page === "signup") {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>Talent API</h1>

          <p className="subtitle">
            Welcome! Please login or create an account.
          </p>

          <div className="tabs">
            <button
              className={page === "login" ? "active" : ""}
              onClick={() => {
                setPage("login");
                setMessage("");
              }}
            >
              Login
            </button>

            <button
              className={page === "signup" ? "active" : ""}
              onClick={() => {
                setPage("signup");
                setMessage("");
              }}
            >
              Sign Up
            </button>
          </div>

          <form
            onSubmit={page === "login" ? handleLogin : handleSignup}
          >
            {page === "signup" && (
              <>
                <label>Name</label>

                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <label>Role</label>

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
              </>
            )}

            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {message && <p className="message">{message}</p>}

            <button
              className="submit-btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : page === "login"
                ? "Login"
                : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD
  if (page === "admin") {
    return (
      <Dashboard
        title="Admin Dashboard"
        user={user}
        token={token}
        endpoint="/users/admin"
        onLogout={handleLogout}
      />
    );
  }

  // MEMBER DASHBOARD
  if (page === "member") {
    return (
      <Dashboard
        title="Member Dashboard"
        user={user}
        token={token}
        endpoint="/users/member"
        onLogout={handleLogout}
      />
    );
  }

  return null;
}

// DASHBOARD COMPONENT
function Dashboard({ title, user, token, endpoint, onLogout }) {
  const [apiMessage, setApiMessage] = useState("Loading...");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await fetch(`${API_URL}${endpoint}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Access denied");
        }

        setApiMessage(data.message);
      } catch (error) {
        setError(error.message);
      }
    };

    fetchDashboard();
  }, [endpoint, token]);

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <h1>{title}</h1>

        <p className="welcome">
          Welcome, {user?.name}!
        </p>

        <div className="user-info">
          <p>
            <strong>Name:</strong> {user?.name}
          </p>

          <p>
            <strong>Email:</strong> {user?.email}
          </p>

          <p>
            <strong>Role:</strong> {user?.role}
          </p>
        </div>

        {error ? (
          <p className="message">{error}</p>
        ) : (
          <p className="api-message">{apiMessage}</p>
        )}

        <button className="logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default App;
