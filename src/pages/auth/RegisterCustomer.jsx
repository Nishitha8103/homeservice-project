import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  isPasswordStrong,
  PASSWORD_REQUIREMENT_MESSAGE,
} from '../../utils/passwordValidation';
import { supabase } from '../../supabase';
import { states, districts } from '../../utils/indiaData';
import './Auth.css';
import "./RegisterCustomer.css";


const RegisterCustomer = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    state: '',
    district: '',
  });

  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();



  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ SINGLE handleSubmit (correct)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Password validation
    if (!isPasswordStrong(formData.password)) {
      setError(PASSWORD_REQUIREMENT_MESSAGE);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // 0️⃣ Check if email already exists in profiles table
    const { data: existingProfile } = await supabase
      .from('profiles')
      .select('email')
      .eq('email', formData.email)
      .single();

    if (existingProfile) {
      setError('Email already registered');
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

    // 2️⃣ Insert into profiles table (NO password here)
    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id, // MUST match auth.uid()
      email: formData.email,
      role: 'customer',
      state: formData.state,
      district: formData.district,
    });

    if (profileError) {
      setError(profileError.message);
      return;
    }

    alert('Registration successful. Please login.');
    navigate('/login');
  };

  return (
    <div className="auth-container customer-register-bg">
      <div className="auth-card">
        <h1>Customer Registration</h1>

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
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                👁
              </button>
            </div>
            <p className="password-hint">
              {PASSWORD_REQUIREMENT_MESSAGE}
            </p>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                👁
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>State</label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              required
            >
              <option value="">Select State</option>
              {states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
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
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
            </select>
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary">
            Register
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterCustomer;
