import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  isPasswordStrong,
  PASSWORD_REQUIREMENT_MESSAGE,
} from "../../utils/passwordValidation";
import { supabase } from "../../supabase";
import { states, districts } from "../../utils/indiaData";
import "./Auth.css";
import "./RegisterWorker.css";

const RegisterWorker = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    profession: "",
    state: "",
    district: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [certificateName, setCertificateName] = useState("");
  const [certificateFile, setCertificateFile] = useState(null);

  const navigate = useNavigate();

  const professions = ["Welder", "Plumber", "Electrician", "Painter"];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCertificateChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCertificateName(file.name);
      setCertificateFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Password checks
    if (!isPasswordStrong(formData.password)) {
      setError(PASSWORD_REQUIREMENT_MESSAGE);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!certificateFile) {
      setError("Worker certificate is required");
      return;
    }

    // Check if email already exists in profiles
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("email")
      .eq("email", formData.email)
      .single();

    if (existingProfile) {
      setError("Email already registered");
      return;
    }

    // 1️⃣ Supabase Auth signup
    const { data, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      setError(authError.message);
      return;
    }

    const userId = data.user.id;

    // 2️⃣ Upload certificate to storage
    let certificateUrl = "";
    try {
      const filePath = `certificates/${userId}/${Date.now()}-${certificateFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("HomeServiceBucket")
        .upload(filePath, certificateFile, { upsert: true });

      if (!uploadError) {
        const { data: publicData } = await supabase.storage
          .from("HomeServiceBucket")
          .getPublicUrl(filePath);
        certificateUrl = publicData.publicUrl;
      }
    } catch (err) {
      console.warn("Certificate upload failed", err);
    }

    // 3️⃣ Insert into profiles (ONLY basic/admin fields)
    const { error: profileError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          email: formData.email,
          role: "worker",
          profession: formData.profession,
          state: formData.state,
          district: formData.district,
          certificate: certificateUrl,
          status: "pending",
          profile_image: "",
        },
        { onConflict: "id" }
      );

    if (profileError) {
      setError(profileError.message);
      return;
    }

    // 4️⃣ Insert into worker_profiles (worker details)
    const { error: workerProfileError } = await supabase
      .from("worker_profiles")
      .upsert({
        user_id: userId,
        full_name: "",
        profession: formData.profession,
        services: "",
        contact: "",
        age: null,
        availability: true,
        availability_start: "09:00",
        availability_end: "17:00",
      });

    if (workerProfileError) {
      setError(workerProfileError.message);
      return;
    }

    alert("Worker registered successfully. Please wait for admin approval.");
    navigate("/login");
  };

  return (
    <div className="auth-container worker-register-bg">
      <div className="auth-card">
        <h1>Worker Registration</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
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
              <button type="button" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
            <p className="password-hint">{PASSWORD_REQUIREMENT_MESSAGE}</p>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Profession</label>
            <select name="profession" value={formData.profession} onChange={handleChange} required>
              <option value="">Select Profession</option>
              {professions.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Upload Worker Certificate</label>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleCertificateChange} required />
            {certificateName && <p>Selected: {certificateName}</p>}
          </div>

          <div className="form-group">
            <label>State</label>
            <select name="state" value={formData.state} onChange={handleChange} required>
              <option value="">Select State</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>District</label>
            <select
              name="district"
              value={formData.district}
              onChange={handleChange}
              required
              disabled={!formData.state}
            >
              <option value="">Select District</option>
              {formData.state &&
                districts[formData.state]?.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
            </select>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary">Register</button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterWorker;
