import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../supabase";
import { useAuth } from "../../contexts/AuthContext";
import "./Auth.css";

const OAuthCallback = () => {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const handleSession = async (session) => {
      try {
        const userId = session.user.id;

        // Check if profile exists
        let { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        // If profile doesn't exist, create one with default role as customer
        if (profileError && profileError.code === "PGRST116") {
          // Profile doesn't exist, create one
          const { data: newProfile, error: createError } = await supabase
            .from("profiles")
            .insert({
              id: userId,
              email: session.user.email,
              full_name: session.user.user_metadata?.full_name || session.user.email?.split("@")[0] || "User",
              role: "customer", // Default role for Google sign-in
              created_at: new Date().toISOString(),
            })
            .select()
            .single();

          if (createError) {
            setError("Failed to create profile: " + createError.message);
            setLoading(false);
            return;
          }

          profile = newProfile;
        } else if (profileError) {
          setError("Failed to fetch profile: " + profileError.message);
          setLoading(false);
          return;
        }

        // Save user in AuthContext + localStorage
        login(profile);

        // Navigate by role (case-insensitive)
        const role = (profile.role || "").toString().toLowerCase();
        if (role === "worker") {
          navigate("/worker/home", { replace: true });
        } else if (role === "admin") {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/customer/home", { replace: true });
        }
      } catch (err) {
        setError("An unexpected error occurred: " + err.message);
        setLoading(false);
      }
    };

    const handleOAuthCallback = async () => {
      try {
        // Wait a bit for Supabase to process the URL hash
        await new Promise(resolve => setTimeout(resolve, 500));

        // Get the session from the URL hash
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          setError(sessionError.message);
          setLoading(false);
          return;
        }

        if (!session) {
          // If no session, try to get user directly and retry
          const { data: { user }, error: userError } = await supabase.auth.getUser();
          if (user && !userError) {
            // User exists but session might not be ready, wait a bit more
            await new Promise(resolve => setTimeout(resolve, 500));
            const { data: { session: retrySession } } = await supabase.auth.getSession();
            if (retrySession) {
              await handleSession(retrySession);
              return;
            }
          }
          
          setError("No session found. Please try logging in again.");
          setLoading(false);
          setTimeout(() => navigate("/login"), 2000);
          return;
        }

        await handleSession(session);
      } catch (err) {
        setError("An unexpected error occurred: " + err.message);
        setLoading(false);
      }
    };

    handleOAuthCallback();
  }, [navigate, login]);

  if (loading) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Completing sign in...</h2>
          <p>Please wait while we sign you in.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h2>Sign in Error</h2>
          <div className="error-message">{error}</div>
          <button
            onClick={() => navigate("/login")}
            className="btn-primary"
            style={{ marginTop: "1rem" }}
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default OAuthCallback;

