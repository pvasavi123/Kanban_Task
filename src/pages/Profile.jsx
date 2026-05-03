import React, { useState, useEffect, useContext } from "react";
import Sidebar from "../components/Sidebar";
import { authAPI, dashboardAPI } from "../services/api";
import { ThemeContext } from "../context/ThemeContext";

function Profile() {
  const theme = useContext(ThemeContext);
  
  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
    bio: "",
    description: "",
    image: ""
  });

  const [viewMode, setViewMode] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    boardsCount: 0,
    tasksCount: 0,
    completedTasks: 0
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      // Get user data from login response stored in localStorage
      const userData = JSON.parse(localStorage.getItem("user"));
      
      if (userData) {
        setUser({
          name: userData.name || '',
          email: userData.email || '',
          phone: userData.phone || '',
          role: 'Team Member',
          bio: '',
          description: '',
          image: ''
        });
        setViewMode(true);
      }
      
      // Fetch user stats
      const statsResponse = await dashboardAPI.getStats();
      setStats({
        boardsCount: statsResponse.data.total_boards,
        tasksCount: statsResponse.data.total_tasks,
        completedTasks: statsResponse.data.completed_tasks
      });
    } catch (error) {
      console.error('Failed to fetch profile data:', error);
    }
  };

  const validateProfile = () => {
    const newErrors = {};
    
    if (!user.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (user.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (user.name.trim().length > 50) {
      newErrors.name = 'Name must be less than 50 characters';
    }
    
    if (!user.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(user.email)) {
      newErrors.email = 'Email is invalid';
    }
    
    if (user.phone && !/^\+?[\d\s\-\(\)]+$/.test(user.phone)) {
      newErrors.phone = 'Phone number is invalid';
    }
    
    if (user.role && user.role.trim().length > 50) {
      newErrors.role = 'Role must be less than 50 characters';
    }
    
    if (user.bio && user.bio.trim().length > 200) {
      newErrors.bio = 'Bio must be less than 200 characters';
    }
    
    if (user.description && user.description.trim().length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateProfile()) return;
    
    setLoading(true);
    try {
      // Save profile data to localStorage
      localStorage.setItem("profile", JSON.stringify(user));
      setViewMode(true);
    } catch (error) {
      setErrors({ 
        general: 'Failed to update profile. Please try again.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setUser(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setUser({ ...user, image: reader.result });
    };
    if (file) reader.readAsDataURL(file);
  };

  const styles = {
    container: {
      flex: 1,
      padding: "32px",
      maxWidth: "1200px",
      margin: "0 auto",
      "@media (max-width: 768px)": {
        padding: "16px",
        marginLeft: "0"
      }
    },

    // Page Header
    pageHeader: {
      marginBottom: "32px"
    },
    pageHeaderContent: {
      marginBottom: "24px"
    },
    pageTitle: {
      fontSize: "32px",
      fontWeight: "700",
      color: theme.colors.text.primary,
      margin: "0 0 8px 0",
      lineHeight: "1.2"
    },
    pageSubtitle: {
      fontSize: "16px",
      color: theme.colors.text.secondary,
      margin: "0",
      lineHeight: "1.5"
    },

    // Stats Row
    statsRow: {
      display: "flex",
      gap: "24px",
      flexWrap: "wrap",
      "@media (max-width: 768px)": {
        flexDirection: "column",
        gap: "16px"
      }
    },
    statCard: {
      display: "flex",
      alignItems: "center",
      gap: "16px",
      padding: "20px",
      background: theme.colors.card,
      borderRadius: "12px",
      border: `1px solid ${theme.colors.border}`,
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
      minWidth: "200px"
    },
    statIcon: {
      fontSize: "24px",
      width: "48px",
      height: "48px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "#f3f4f6",
      borderRadius: "12px"
    },
    statContent: {
      flex: 1
    },
    statNumber: {
      fontSize: "24px",
      fontWeight: "700",
      color: theme.colors.text.primary,
      lineHeight: "1",
      marginBottom: "4px"
    },
    statLabel: {
      fontSize: "14px",
      color: theme.colors.text.secondary,
      lineHeight: "1"
    },

    // Profile Card
    profileCard: {
      background: theme.colors.card,
      borderRadius: "16px",
      border: `1px solid ${theme.colors.border}`,
      boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
      overflow: "hidden"
    },

    // Profile Header
    profileHeader: {
      display: "flex",
      alignItems: "center",
      padding: "32px",
      borderBottom: `1px solid ${theme.colors.border}`,
      gap: "24px",
      "@media (max-width: 768px)": {
        flexDirection: "column",
        padding: "20px",
        textAlign: "center"
      }
    },
    profileAvatar: {
      position: "relative",
      flexShrink: 0
    },
    avatarImage: {
      width: "96px",
      height: "96px",
      borderRadius: "50%",
      objectFit: "cover"
    },
    avatarPlaceholder: {
      width: "96px",
      height: "96px",
      borderRadius: "50%",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      color: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "32px",
      fontWeight: "700"
    },
    onlineStatus: {
      position: "absolute",
      bottom: "4px",
      right: "4px",
      width: "20px",
      height: "20px",
      backgroundColor: "#10b981",
      border: "3px solid #ffffff",
      borderRadius: "50%"
    },
    profileInfo: {
      flex: 1,
      minWidth: 0
    },
    profileNameSection: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      marginBottom: "12px"
    },
    profileName: {
      fontSize: "24px",
      fontWeight: "700",
      color: "#1f2937",
      margin: "0",
      lineHeight: "1.2"
    },
    profileBadge: {
      padding: "4px 12px",
      background: "#f3f4f6",
      color: "#6b7280",
      borderRadius: "20px",
      fontSize: "12px",
      fontWeight: "500",
      textTransform: "uppercase",
      letterSpacing: "0.5px"
    },
    profileContact: {
      display: "flex",
      flexDirection: "column",
      gap: "8px"
    },
    contactItem: {
      display: "flex",
      alignItems: "center",
      gap: "8px"
    },
    contactIcon: {
      fontSize: "16px",
      width: "20px",
      textAlign: "center"
    },
    contactText: {
      fontSize: "14px",
      color: "#6b7280",
      lineHeight: "1.4"
    },
    profileActions: {
      flexShrink: 0
    },
    saveButton: {
      padding: "12px 24px",
      background: "#6366f1",
      color: "#ffffff",
      border: "none",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.2s ease",
      boxShadow: "0 1px 2px rgba(0, 0, 0, 0.1)"
    },

    // Profile Content
    profileContent: {
      padding: "32px"
    },

    // View Mode
    viewMode: {
      animation: "fadeIn 0.3s ease"
    },
    viewModeHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "32px",
      paddingBottom: "16px",
      borderBottom: "1px solid #e5e7eb"
    },
    viewModeTitle: {
      fontSize: "20px",
      fontWeight: "600",
      color: "#1f2937",
      margin: "0"
    },
    editButton: {
      padding: "8px 16px",
      background: "#ffffff",
      color: "#6366f1",
      border: "1px solid #6366f1",
      borderRadius: "8px",
      fontSize: "14px",
      fontWeight: "500",
      cursor: "pointer",
      transition: "all 0.2s ease"
    },
    profileDetails: {
      display: "flex",
      flexDirection: "column",
      gap: "32px"
    },
    detailSection: {
      display: "flex",
      flexDirection: "column",
      gap: "16px"
    },
    detailTitle: {
      fontSize: "16px",
      fontWeight: "600",
      color: "#1f2937",
      margin: "0"
    },
    detailGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: "16px",
      "@media (max-width: 768px)": {
        gridTemplateColumns: "1fr",
        gap: "12px"
      }
    },
    detailItem: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
      padding: "16px",
      background: "#f9fafb",
      borderRadius: "8px",
      border: "1px solid #e5e7eb"
    },
    detailLabel: {
      fontSize: "12px",
      fontWeight: "500",
      color: "#6b7280",
      textTransform: "uppercase",
      letterSpacing: "0.5px"
    },
    detailValue: {
      fontSize: "14px",
      color: "#1f2937",
      fontWeight: "500"
    },
    bioText: {
      fontSize: "14px",
      color: "#4b5563",
      lineHeight: "1.6",
      margin: "0 0 16px 0"
    },
    descriptionText: {
      fontSize: "14px",
      color: "#4b5563",
      lineHeight: "1.6",
      margin: "0"
    },

    // Edit Mode
    editMode: {
      animation: "fadeIn 0.3s ease"
    },
    editModeHeader: {
      marginBottom: "32px",
      paddingBottom: "16px",
      borderBottom: "1px solid #e5e7eb"
    },
    editModeTitle: {
      fontSize: "20px",
      fontWeight: "600",
      color: "#1f2937",
      margin: "0 0 8px 0"
    },
    editModeSubtitle: {
      fontSize: "14px",
      color: "#6b7280",
      margin: "0",
      lineHeight: "1.4"
    },
    formContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "32px"
    },
    formSection: {
      display: "flex",
      flexDirection: "column",
      gap: "16px"
    },
    formSectionTitle: {
      fontSize: "16px",
      fontWeight: "600",
      color: "#1f2937",
      margin: "0"
    },
    formGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
      gap: "20px",
      "@media (max-width: 768px)": {
        gridTemplateColumns: "1fr",
        gap: "16px"
      }
    },
    formField: {
      display: "flex",
      flexDirection: "column",
      gap: "6px"
    },
    formLabel: {
      fontSize: "14px",
      fontWeight: "500",
      color: "#374151",
      lineHeight: "1.4"
    },
    formInput: {
      padding: "10px 14px",
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      fontSize: "14px",
      lineHeight: "1.5",
      color: "#1f2937",
      background: "#ffffff",
      transition: "border-color 0.2s ease"
    },
    formTextarea: {
      padding: "10px 14px",
      border: "1px solid #d1d5db",
      borderRadius: "8px",
      fontSize: "14px",
      lineHeight: "1.5",
      color: "#1f2937",
      background: "#ffffff",
      transition: "border-color 0.2s ease",
      resize: "vertical",
      fontFamily: "inherit"
    },
    fileInputWrapper: {
      position: "relative"
    },
    fileInput: {
      position: "absolute",
      opacity: "0",
      width: "100%",
      height: "100%",
      cursor: "pointer"
    },
    fileInputPlaceholder: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "20px",
      border: "2px dashed #d1d5db",
      borderRadius: "8px",
      background: "#f9fafb",
      cursor: "pointer",
      transition: "all 0.2s ease"
    },
    fileInputIcon: {
      fontSize: "24px"
    },
    fileInputText: {
      fontSize: "14px",
      color: "#6b7280"
    },
    errorMessage: {
      fontSize: "12px",
      color: "#ef4444",
      marginTop: "4px",
      lineHeight: "1.4"
    }
  };

  return (
    <div className="d-flex" style={{ background: theme.colors.background, minHeight: "100vh" }}>
      <Sidebar />

      <div style={{...styles.container, marginLeft: "240px"}}>
        
        {/* PAGE HEADER */}
        <div style={styles.pageHeader}>
          <div style={styles.pageHeaderContent}>
            <h1 style={styles.pageTitle}>Profile</h1>
            <p style={styles.pageSubtitle}>Manage your personal information and preferences</p>
          </div>
          <div style={styles.statsRow}>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>📋</div>
              <div style={styles.statContent}>
                <div style={styles.statNumber}>{stats.boardsCount}</div>
                <div style={styles.statLabel}>Boards</div>
              </div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>✅</div>
              <div style={styles.statContent}>
                <div style={styles.statNumber}>{stats.tasksCount}</div>
                <div style={styles.statLabel}>Total Tasks</div>
              </div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>🎯</div>
              <div style={styles.statContent}>
                <div style={styles.statNumber}>{stats.completedTasks}</div>
                <div style={styles.statLabel}>Completed</div>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN PROFILE CARD */}
        <div style={styles.profileCard}>

          {/* PROFILE HEADER */}
          <div style={styles.profileHeader}>
            <div style={styles.profileAvatar}>
              {user.image ? (
                <img src={user.image} style={styles.avatarImage} />
              ) : (
                <div style={styles.avatarPlaceholder}>
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </div>
              )}
              <div style={styles.onlineStatus}></div>
            </div>

            <div style={styles.profileInfo}>
              <div style={styles.profileNameSection}>
                <h2 style={styles.profileName}>{user.name || 'Your Name'}</h2>
                <div style={styles.profileBadge}>{user.role || 'Team Member'}</div>
              </div>
              <div style={styles.profileContact}>
                <div style={styles.contactItem}>
                  <span style={styles.contactIcon}>📧</span>
                  <span style={styles.contactText}>{user.email || 'email@example.com'}</span>
                </div>
                <div style={styles.contactItem}>
                  <span style={styles.contactIcon}>📱</span>
                  <span style={styles.contactText}>{user.phone || '+1234567890'}</span>
                </div>
              </div>
            </div>

            <div style={styles.profileActions}>
              {!viewMode && (
                <button style={styles.saveButton} onClick={handleSave} disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              )}
            </div>
          </div>

          {/* PROFILE CONTENT */}
          <div style={styles.profileContent}>
            
            {/* VIEW MODE */}
            {viewMode && (
              <div style={styles.viewMode}>
                <div style={styles.viewModeHeader}>
                  <h3 style={styles.viewModeTitle}>Profile Information</h3>
                  <button
                    style={styles.editButton}
                    onClick={() => setViewMode(false)}
                  >
                    Edit Profile
                  </button>
                </div>
                
                <div style={styles.profileDetails}>
                  <div style={styles.detailSection}>
                    <h4 style={styles.detailTitle}>Basic Information</h4>
                    <div style={styles.detailGrid}>
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Full Name</span>
                        <span style={styles.detailValue}>{user.name || 'Not provided'}</span>
                      </div>
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Email</span>
                        <span style={styles.detailValue}>{user.email || 'Not provided'}</span>
                      </div>
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Phone</span>
                        <span style={styles.detailValue}>{user.phone || 'Not provided'}</span>
                      </div>
                      <div style={styles.detailItem}>
                        <span style={styles.detailLabel}>Role</span>
                        <span style={styles.detailValue}>{user.role || 'Not provided'}</span>
                      </div>
                    </div>
                  </div>

                  {(user.bio || user.description) && (
                    <div style={styles.detailSection}>
                      <h4 style={styles.detailTitle}>About</h4>
                      {user.bio && <p style={styles.bioText}>{user.bio}</p>}
                      {user.description && <p style={styles.descriptionText}>{user.description}</p>}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EDIT MODE */}
            {!viewMode && (
              <div style={styles.editMode}>
                <div style={styles.editModeHeader}>
                  <h3 style={styles.editModeTitle}>Edit Profile</h3>
                  <p style={styles.editModeSubtitle}>Update your personal information</p>
                </div>

                <div style={styles.formContainer}>
                  <div style={styles.formSection}>
                    <h4 style={styles.formSectionTitle}>Basic Information</h4>
                    <div style={styles.formGrid}>
                      <div style={styles.formField}>
                        <label style={styles.formLabel}>Full Name</label>
                        <input
                          style={{...styles.formInput, borderColor: errors.name ? '#ef4444' : undefined}}
                          value={user.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          placeholder="Enter your full name"
                        />
                        {errors.name && <div style={styles.errorMessage}>{errors.name}</div>}
                      </div>

                      <div style={styles.formField}>
                        <label style={styles.formLabel}>Email Address</label>
                        <input
                          style={{...styles.formInput, borderColor: errors.email ? '#ef4444' : undefined}}
                          value={user.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          placeholder="Enter your email"
                          type="email"
                        />
                        {errors.email && <div style={styles.errorMessage}>{errors.email}</div>}
                      </div>

                      <div style={styles.formField}>
                        <label style={styles.formLabel}>Phone Number</label>
                        <input
                          style={{...styles.formInput, borderColor: errors.phone ? '#ef4444' : undefined}}
                          value={user.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          placeholder="Enter your phone number"
                        />
                        {errors.phone && <div style={styles.errorMessage}>{errors.phone}</div>}
                      </div>

                      <div style={styles.formField}>
                        <label style={styles.formLabel}>Role</label>
                        <input
                          style={{...styles.formInput, borderColor: errors.role ? '#ef4444' : undefined}}
                          value={user.role}
                          onChange={(e) => handleInputChange('role', e.target.value)}
                          placeholder="Enter your role"
                        />
                        {errors.role && <div style={styles.errorMessage}>{errors.role}</div>}
                      </div>
                    </div>
                  </div>

                  <div style={styles.formSection}>
                    <h4 style={styles.formSectionTitle}>Additional Information</h4>
                    <div style={styles.formField}>
                      <label style={styles.formLabel}>Profile Image</label>
                      <div style={styles.fileInputWrapper}>
                        <input type="file" onChange={handleImage} style={styles.fileInput} />
                        <div style={styles.fileInputPlaceholder}>
                          <span style={styles.fileInputIcon}>📷</span>
                          <span style={styles.fileInputText}>Choose file or drag and drop</span>
                        </div>
                      </div>
                    </div>

                    <div style={styles.formField}>
                      <label style={styles.formLabel}>Bio</label>
                      <textarea
                        style={{...styles.formTextarea, borderColor: errors.bio ? '#ef4444' : undefined}}
                        value={user.bio}
                        onChange={(e) => handleInputChange('bio', e.target.value)}
                        placeholder="Tell us about yourself"
                        rows={3}
                      />
                      {errors.bio && <div style={styles.errorMessage}>{errors.bio}</div>}
                    </div>

                    <div style={styles.formField}>
                      <label style={styles.formLabel}>Description</label>
                      <textarea
                        style={{...styles.formTextarea, borderColor: errors.description ? '#ef4444' : undefined}}
                        value={user.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder="Additional information about yourself"
                        rows={4}
                      />
                      {errors.description && <div style={styles.errorMessage}>{errors.description}</div>}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;