import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "../../supabase";
import { useAuth } from "../../contexts/AuthContext";
import "./Auth.css";
import "./login.css";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        setError(error.message);
        return;
      }

      const userId = data?.user?.id;
      if (!userId) {
        setError("Login failed: no user session returned.");
        return;
      }

      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError || !profile) {
        setError("Profile not found");
        return;
      }

      const normalizedProfile = {
        ...profile,
        role: profile.role?.toLowerCase(),
      };

      // ✅ WORKER STATUS CHECK
      if (
        normalizedProfile.role === "worker" &&
        normalizedProfile.status !== "approved"
      ) {
        alert(
          `Your account is not approved yet. Status: ${normalizedProfile.status}`
        );
        await supabase.auth.signOut();
        return;
      }

      login(normalizedProfile);

      // Navigate based on role
      if (normalizedProfile.role === "worker") {
        navigate("/worker/home", { replace: true });
      } else if (normalizedProfile.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else {
        navigate("/customer/home", { replace: true });
      }
    } catch (err) {
      console.error("Login error", err);
      setError(err.message || "Something went wrong");
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    setError("");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (error) {
        setError("Failed to login with Google: " + error.message);
      }
    } catch (err) {
      console.error("Google login error", err);
      setError("Failed to login with Google");
    }
  };

  return (
    <div className="auth-container login-bg">
      <div className="auth-card">
        <h1>Welcome to HomeGenie</h1>
        <h2>Login</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary">
            Login
          </button>
        </form>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="btn-google"
        >
          Continue with Google
        </button>

        <p className="auth-link">
          Don't have an account?{" "}
          <Link to="/register/customer">Register as Customer</Link> or{" "}
          <Link to="/register/worker">Register as Worker</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
