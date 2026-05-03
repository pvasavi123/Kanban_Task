import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI } from "../services/api";
import { ThemeContext } from "../context/ThemeContext";
import loginImg from "../assets/login.jpg";

function Login() {
  const navigate = useNavigate();
  const theme = useContext(ThemeContext);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form state and validation
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleLogin = async () => {
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const response = await authAPI.login({
        email: formData.email,
        password: formData.password
      });
      
      // Store auth token and user data
      localStorage.setItem('authToken', response.data.token || 'dummy-token');
      localStorage.setItem('user', JSON.stringify(response.data.user));
      localStorage.setItem('isLoggedIn', 'true');
      
      navigate('/dashboard');
    } catch (error) {
      setErrors({ 
        general: error.response?.data?.message || 'Login failed. Please check your credentials.' 
      });
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <>
      {/* INTERNAL CSS */}
      <style>{`
        .login-container {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .login-card {
          display: flex;
          width: 950px;
          height: 560px;
          border-radius: 20px;
          overflow: hidden;
          background: ${theme.dark ? theme.colors.card : "#ffffff"};
          box-shadow: 0 25px 60px rgba(0,0,0,0.15);
        }

        @media (max-width: 768px) {
          .login-card {
            width: 95%;
            height: auto;
            flex-direction: column;
            margin: 20px;
          }
          
          .login-left {
            height: 200px;
          }
          
          .login-right {
            padding: 20px;
          }
        }

        /* LEFT */
        .login-left {
          flex: 1;
          position: relative;
        }

        .login-left img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .overlay {
          position: absolute;
          bottom: 0;
          width: 100%;
          padding: 30px;
          background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
          color: white;
        }

        /* RIGHT */
        .login-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: ${theme.colors.text.primary};
        }

        .form-box {
          width: 80%;
          max-width: 360px;
        }

        @media (max-width: 768px) {
          .form-box {
            width: 90%;
            max-width: none;
          }
        }

        h2 {
          font-weight: 700;
        }

        .subtitle {
          color: ${theme.colors.text.secondary};
          margin-bottom: 20px;
        }

        .input-group {
          position: relative;
          margin-bottom: 18px;
        }

        .input-group i {
          position: absolute;
          left: 12px;
          top: 12px;
          color: #64748b;
        }

        .input-group input {
          width: 100%;
          padding: 12px 12px 12px 38px;
          border-radius: 10px;
          border: 1px solid ${theme.colors.border};
          background: ${theme.colors.card};
          color: ${theme.colors.text.primary};
        }

        .input-group input:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37,99,235,0.2);
        }

        .toggle-pass {
          position: absolute;
          right: 12px;
          top: 12px;
          cursor: pointer;
          color: #2563eb;
          font-size: 13px;
        }

        .forgot {
          text-align: right;
          font-size: 13px;
          color: #2563eb;
          margin-bottom: 15px;
          cursor: pointer;
        }

        .login-btn {
          width: 100%;
          padding: 12px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg,#2563eb,#1d4ed8);
          color: white;
          transition: 0.3s;
        }

        .login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(37,99,235,0.3);
        }

        .divider {
          text-align: center;
          margin: 12px 0;
          color: ${theme.colors.text.muted};
        }

        .google-btn {
          width: 100%;
          padding: 10px;
          border-radius: 10px;
          border: 1px solid ${theme.dark ? "#334155" : "#d1d5db"};
          background: transparent;
          color: ${theme.dark ? "#fff" : "#000"};
        }

        .signup {
          text-align: center;
          margin-top: 15px;
        }

        /* TOGGLE */
        .toggle-mode {
          position: absolute;
          top: 20px;
          right: 30px;
          cursor: pointer;
          padding: 8px 14px;
          border-radius: 20px;
          background: ${theme.dark ? "#1e293b" : "#e5e7eb"};
        }
      `}</style>

      <div className="login-container">

        {/* GLOBAL DARK MODE */}
        <div className="toggle-mode" onClick={() => theme.setDark(!theme.dark)}>
          {theme.dark ? "☀ Light" : "🌙 Dark"}
        </div>

        <div className="login-card">

          {/* LEFT IMAGE */}
          <div className="login-left">
            <img src={loginImg} alt="kanban" />
            <div className="overlay">
              <h2>Kanban Workflow 🚀</h2>
              <p>
                Visualize your work. Move tasks from To-Do → In Progress → Done.
                Stay productive and organized.
              </p>
            </div>
          </div>

          {/* RIGHT FORM */}
          <div className="login-right">
            <div className="form-box">

              <h2>Welcome Back 👋</h2>
              <p className="subtitle">Login to continue</p>

              <div className="input-group">
                <i className="bi bi-envelope"></i>
                <input 
                  type="email" 
                  placeholder="Email" 
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  style={{ borderColor: errors.email ? '#ef4444' : undefined }}
                />
              </div>
              {errors.email && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-10px', marginBottom: '10px' }}>{errors.email}</div>}

              <div className="input-group">
                <i className="bi bi-lock"></i>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  style={{ borderColor: errors.password ? '#ef4444' : undefined }}
                />
                <span
                  className="toggle-pass"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ cursor: 'pointer', color: '#2563eb', fontSize: '13px' }}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </span>
              </div>
              {errors.password && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-10px', marginBottom: '10px' }}>{errors.password}</div>}

              {errors.general && <div style={{ color: '#ef4444', fontSize: '12px', marginBottom: '10px', textAlign: 'center' }}>{errors.general}</div>}

              <div className="forgot">Forgot password?</div>

              <button
                className="login-btn"
                onClick={handleLogin}
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

              <div className="divider">OR</div>

              <button className="google-btn">
                <i className="bi bi-google"></i> Continue with Google
              </button>

              <p className="signup">
                Don’t have an account? <Link to="/signup">Signup</Link>
              </p>

            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default Login;