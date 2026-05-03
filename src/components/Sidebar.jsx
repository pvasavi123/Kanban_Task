import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaHome, FaTasks, FaUser, FaSignOutAlt } from "react-icons/fa";
import { boardAPI } from "../services/api";   // ✅ API import

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [boards, setBoards] = useState([]);

  // ✅ Fetch boards from backend
  useEffect(() => {
    fetchBoards();
  }, []);

  const fetchBoards = async () => {
    try {
      const res = await boardAPI.getBoards();  // 🔥 backend call
      setBoards(res.data);
    } catch (error) {
      console.error("Failed to fetch boards:", error);
    }
  };

  // ✅ Navigate to last board
  const handleBoardsClick = () => {
    if (boards.length > 0) {
      navigate(`/board/${boards[boards.length - 1].id}`);
    } else {
      navigate("/dashboard");
    }
  };

  const menu = [
    { name: "Dashboard", path: "/dashboard", icon: <FaHome /> },
    { name: "Boards", action: handleBoardsClick, icon: <FaTasks /> },
    { name: "Profile", path: "/profile", icon: <FaUser /> },
  ];

  const handleLogout = () => {
    localStorage.clear(); // only for auth/token
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div>
      <style>{`
        .sidebar {
          width: 240px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 20px;
          min-height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 1000;
        }

        @media (max-width: 768px) {
          .sidebar {
            width: 200px;
            padding: 15px;
          }
        }

        @media (max-width: 576px) {
          .sidebar {
            width: 100%;
            position: relative;
            min-height: auto;
          }
        }

        .sidebar-item {
          padding: 12px 16px;
          margin-bottom: 8px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          color: rgba(255, 255, 255, 0.8);
        }

        .sidebar-item:hover {
          background: rgba(255, 255, 255, 0.1);
          color: white;
        }

        .sidebar-item.active {
          background: rgba(255, 255, 255, 0.2);
          color: white;
        }
      `}</style>
      <div className="sidebar d-flex flex-column justify-content-between">

      {/* TOP */}
      <div>
        <h4 className="mb-4 fw-bold text-white">⚡ Kanban</h4>

        {/* MENU */}
        {menu.map((item) => (
          <div
            key={item.name}
            className={`sidebar-item d-flex align-items-center ${
              isActive(item.path) ? "active" : ""
            }`}
            onClick={() =>
              item.action ? item.action() : navigate(item.path)
            }
          >
            <span className="me-2">{item.icon}</span>
            {item.name}
          </div>
        ))}

        {/* BOARDS */}
        <div style={{ marginTop: "20px" }}>
          <small style={{ color: "#ccc" }}>Your Boards</small>

          {boards.length === 0 ? (
            <p style={{ fontSize: "12px", color: "#aaa" }}>
              No boards
            </p>
          ) : (
            boards.map((board) => (
              <div
                key={board.id}
                className={`sidebar-item d-flex align-items-center ${
                  location.pathname === `/board/${board.id}` ? "active" : ""
                }`}
                onClick={() => navigate(`/board/${board.id}`)}
              >
                <span className="me-2">
                  <FaTasks />
                </span>
                {board.name}
              </div>
            ))
          )}
        </div>
      </div>

      {/* LOGOUT */}
      <div>
        <div
          className="sidebar-item d-flex align-items-center text-danger"
          onClick={handleLogout}
        >
          <span className="me-2">
            <FaSignOutAlt />
          </span>
          Logout
        </div>
      </div>

    </div>
    </div>
  );
}

export default Sidebar;