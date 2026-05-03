import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import { authAPI } from "../services/api";

function Signup() {
  const navigate = useNavigate();
  const { dark, setDark } = useContext(ThemeContext);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Form state and validation
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Name must be at least 2 characters';
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Phone number is invalid';
    } else if (formData.phone.replace(/\D/g, '').length < 10) {
      newErrors.phone = 'Phone number must have at least 10 digits';
    }
    
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const createDefaultBoardAndTasks = () => {
    const defaultBoard = {
      id: Date.now().toString(),
      name: "My First Board",
      tasks: {
        todo: [
          {
            id: (Date.now() + 1).toString(),
            title: "Welcome to Kanban!",
            description: "This is your first task. Drag me to 'In Progress' when you start working on me!",
            priority: "Medium",
            date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
            status: "todo"
          },
          {
            id: (Date.now() + 2).toString(),
            title: "Explore the Dashboard",
            description: "Check out your dashboard and learn how to create new boards and tasks.",
            priority: "Low",
            date: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Day after tomorrow
            status: "todo"
          }
        ],
        progress: [
          {
            id: (Date.now() + 3).toString(),
            title: "Complete Your Profile",
            description: "Add more details to your profile to personalize your experience.",
            priority: "High",
            date: new Date().toISOString().split('T')[0], // Today
            status: "progress"
          }
        ],
        done: [
          {
            id: (Date.now() + 4).toString(),
            title: "Sign Up Successfully",
            description: "Congratulations! You've successfully created your account.",
            priority: "High",
            date: new Date().toISOString().split('T')[0], // Today
            status: "done"
          }
        ]
      }
    };

    const boards = [defaultBoard];
    localStorage.setItem("boards", JSON.stringify(boards));
  };

const handleSignup = async () => {
  if (!validateForm()) return;

  setLoading(true);

  try {
    const response = await authAPI.register({
      username: formData.fullName.toLowerCase().replace(/\s+/g, '_'),
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      name: formData.fullName
    });

    // ✅ Success
    alert("Registration successful! Please login to continue.");
    navigate("/");

  } catch (error) {
    setErrors({
      general: error.response?.data?.message || error.message || "Registration failed. Please try again."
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

  const imgUrl =
    "https://img.freepik.com/premium-vector/man-working-vector-white-background_918882-42.jpg";

  return (
    <>
      {/* INTERNAL CSS */}
      <style>{`
        .signup-container {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .signup-card {
          display: flex;
          width: 950px;
          height: 560px;
          border-radius: 20px;
          overflow: hidden;
          background: ${dark ? "#0f172a" : "#ffffff"};
          box-shadow: 0 25px 60px rgba(0,0,0,0.15);
        }

        /* LEFT IMAGE */
        .signup-left {
          flex: 1;
          position: relative;
        }

        .signup-left img {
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

        /* RIGHT FORM */
        .signup-right {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          color: ${dark ? "#e2e8f0" : "#111827"};
        }

        .form-box {
          width: 80%;
          max-width: 360px;
        }

        h2 {
          font-weight: 700;
        }

        .subtitle {
          color: ${dark ? "#94a3b8" : "#6b7280"};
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
          border: 1px solid ${dark ? "#334155" : "#d1d5db"};
          background: ${dark ? "#020617" : "#fff"};
          color: ${dark ? "#fff" : "#000"};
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

        .signup-btn {
          width: 100%;
          padding: 12px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg,#2563eb,#1d4ed8);
          color: white;
          transition: 0.3s;
        }

        .signup-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(37,99,235,0.3);
        }

        .login-link {
          text-align: center;
          margin-top: 15px;
        }

        .toggle-mode {
          position: absolute;
          top: 20px;
          right: 30px;
          cursor: pointer;
          padding: 8px 14px;
          border-radius: 20px;
          background: ${dark ? "#1e293b" : "#e5e7eb"};
        }
      `}</style>

      <div className="signup-container">

        {/* GLOBAL DARK MODE */}
        <div className="toggle-mode" onClick={() => setDark(!dark)}>
          {dark ? "☀ Light" : "🌙 Dark"}
        </div>

        <div className="signup-card">

          {/* LEFT IMAGE */}
          <div className="signup-left">
            <img src={imgUrl} alt="signup" />
            {/* <div className="overlay">
              <h2>Join Kanban 🚀</h2>
              <p>
                Plan your tasks, track progress, and boost productivity using
                visual workflow management.
              </p>
            </div> */}
          </div>

          {/* RIGHT FORM */}
          <div className="signup-right">
            <div className="form-box">

              <h2>Create Account</h2>
              <p className="subtitle">Start managing your tasks</p>

              <div className="input-group">
                <i className="bi bi-person"></i>
                <input 
                  type="text" 
                  placeholder="Full Name" 
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  style={{ borderColor: errors.fullName ? '#ef4444' : undefined }}
                />
              </div>
              {errors.fullName && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-10px', marginBottom: '10px' }}>{errors.fullName}</div>}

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
                <i className="bi bi-telephone"></i>
                <input 
                  type="tel" 
                  placeholder="Phone Number" 
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  style={{ borderColor: errors.phone ? '#ef4444' : undefined }}
                />
              </div>
              {errors.phone && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-10px', marginBottom: '10px' }}>{errors.phone}</div>}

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

              <div className="input-group">
                <i className="bi bi-lock-fill"></i>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  style={{ borderColor: errors.confirmPassword ? '#ef4444' : undefined }}
                />
                <span
                  className="toggle-pass"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ cursor: 'pointer', color: '#2563eb', fontSize: '13px' }}
                >
                  <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </span>
              </div>
              {errors.confirmPassword && <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-10px', marginBottom: '10px' }}>{errors.confirmPassword}</div>}

              {errors.general && <div style={{ color: '#ef4444', fontSize: '12px', marginBottom: '10px', textAlign: 'center' }}>{errors.general}</div>}

              <button className="signup-btn" onClick={handleSignup} disabled={loading}>
                {loading ? 'Signing up...' : 'Signup'}
              </button>

              <p className="login-link">
                Already have an account? <Link to="/">Login</Link>
              </p>

            </div>
          </div>

        </div>
      </div>
    </>
  );
}

export default Signup;