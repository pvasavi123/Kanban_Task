import React, { useState, useEffect, useContext } from "react";

import Sidebar from "../components/Sidebar";

import { useNavigate } from "react-router-dom";

import { boardAPI, dashboardAPI } from "../services/api";

import { ThemeContext } from "../context/ThemeContext";



function Dashboard() {

  const navigate = useNavigate();
  
  const theme = useContext(ThemeContext);

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({

    totalBoards: 0,

    totalTasks: 0,

    inProgress: 0,

    completed: 0

  });



const [boards, setBoards] = useState([]);



  const [showModal, setShowModal] = useState(false);

  const [boardName, setBoardName] = useState("");



  const [errors, setErrors] = useState({});



  const validateBoardName = (name) => {

    if (!name.trim()) {

      return 'Board name is required';

    }

    if (name.trim().length < 2) {

      return 'Board name must be at least 2 characters';

    }

    if (name.trim().length > 50) {

      return 'Board name must be less than 50 characters';

    }

    if (boards.some(board => board.name.toLowerCase() === name.trim().toLowerCase())) {

      return 'A board with this name already exists';

    }

    return '';

  };



const handleCreateBoard = async () => {
  const error = validateBoardName(boardName);
  if (error) {
    setErrors({ boardName: error });
    return;
  }

  try {
    const response = await boardAPI.createBoard({
      name: boardName
    });

    const newBoard = response.data;

    // ✅ Update UI instantly
    setBoards(prev => [...prev, newBoard]);

    // Reset form
    setBoardName("");
    setShowModal(false);
    setErrors({});

  } catch (error) {
    console.error("Create board failed:", error);
  }
};


const handleBoardDelete = async (boardId, event) => {

  event.stopPropagation(); // Prevent navigation to board

  

  if (window.confirm('Are you sure you want to delete this board? This action cannot be undone.')) {

    try {

      console.log('Deleting board:', boardId); // Debug log

      await boardAPI.deleteBoard(boardId);

      console.log('Board deleted, refreshing...'); // Debug log

      // Refresh boards from backend

      const boardsResponse = await boardAPI.getBoards();

      console.log('Boards after delete:', boardsResponse.data); // Debug log

      setBoards(boardsResponse.data);

    } catch (error) {

      console.error("Delete board failed:", error);

      console.error('Error details:', error.response?.data); // Debug log

    }

  }

};



  const handleBoardNameChange = (value) => {

    setBoardName(value);

    if (errors.boardName) {

      setErrors(prev => ({ ...prev, boardName: '' }));

    }

  };



  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("authToken");
    const user = localStorage.getItem("user");
    
    console.log('Auth check - Token exists:', !!token); // Debug log
    console.log('Auth check - User exists:', !!user); // Debug log
    
    if (!token || !user) {
      console.log('User not authenticated, redirecting to login'); // Debug log
      navigate("/");
      return;
    }
    
    fetchDashboardData();
  }, []);



  const fetchDashboardData = async () => {

    try {

      setLoading(true);

      console.log('Fetching dashboard data...'); // Debug log

      

      // Fetch boards first (most important)

      try {

        const boardsResponse = await boardAPI.getBoards();

        console.log('Boards response:', boardsResponse.data); // Debug log

        console.log('Boards type:', typeof boardsResponse.data); // Debug log

        console.log('Boards isArray:', Array.isArray(boardsResponse.data)); // Debug log

      setBoards(Array.isArray(boardsResponse.data) ? boardsResponse.data : []);

      } catch (boardsError) {

        console.error('Failed to fetch boards:', boardsError);

        console.error('Boards error details:', boardsError.response?.data);

        setBoards([]);

      }



      // Then fetch stats

      try {

        const statsResponse = await dashboardAPI.getStats();

        console.log('Stats response:', statsResponse.data); // Debug log

        setStats({

          totalBoards: statsResponse.data.total_boards || 0,

          totalTasks: statsResponse.data.total_tasks || 0,

          inProgress: statsResponse.data.in_progress_tasks || 0,

          completed: statsResponse.data.completed_tasks || 0

        });

      } catch (statsError) {

        console.error('Failed to fetch stats:', statsError);

        setStats({

          totalBoards: boards.length || 0,

          totalTasks: 0,

          inProgress: 0,

          completed: 0

        });

      }

      

    } catch (error) {

      console.error('Failed to fetch dashboard data:', error);

      setStats({

        totalBoards: 0,

        totalTasks: 0,

        inProgress: 0,

        completed: 0

      });

      setBoards([]);

    } finally {

      setLoading(false);

    }

  };

  // Manual refresh function for debugging
  const refreshBoards = async () => {
    console.log('Manual board refresh triggered'); // Debug log
    try {
      const boardsResponse = await boardAPI.getBoards();
      console.log('Manual refresh - Boards response:', boardsResponse.data); // Debug log
      setBoards(boardsResponse.data);
    } catch (error) {
      console.error('Manual refresh failed:', error);
      console.error('Error details:', error.response?.data); // Debug log
    }
  };

  // Test API function for debugging
  const testBoardAPI = async () => {
    console.log('=== BOARD API TEST ==='); // Debug log
    
    // Check authentication
    const token = localStorage.getItem("authToken");
    console.log('Token exists:', !!token);
    console.log('Token value:', token ? token.substring(0, 20) + '...' : 'none');
    
    try {
      console.log('Testing GET /boards/...');
      const response = await boardAPI.getBoards();
      console.log('GET /boards/ SUCCESS:', response.data);
      console.log('Response type:', typeof response.data);
      console.log('Is array:', Array.isArray(response.data));
      console.log('Length:', response.data?.length || 'N/A');
      
      if (response.data && response.data.length > 0) {
        console.log('First board:', response.data[0]);
      }
    } catch (error) {
      console.error('GET /boards/ FAILED:', error);
      console.error('Status:', error.response?.status);
      console.error('Data:', error.response?.data);
    }
    
    console.log('=== END TEST ==='); // Debug log
  };





  // Use API stats if available, otherwise calculate from local data

  const totalBoards = stats.totalBoards || boards.length;

  const totalTasks = stats.totalTasks || boards.reduce(

    (sum, b) =>

      sum +

      (b.tasks?.todo?.length || 0) +

      (b.tasks?.progress?.length || 0) +

      (b.tasks?.done?.length || 0),

    0

  );

  const inProgress = stats.inProgress || boards.reduce(

    (sum, b) => sum + (b.tasks?.progress?.length || 0),

    0

  );

  const completed = stats.completed || boards.reduce(

    (sum, b) => sum + (b.tasks?.done?.length || 0),

    0

  );



  // Debug: Log boards state before rendering
  console.log('Current boards state:', boards); // Debug log
  console.log('Boards length:', boards.length); // Debug log

  return (

    <>

      <style>{`

        .dashboard {

          background: ${theme.dark 

            ? theme.colors.background 

            : "linear-gradient(135deg,#accbf3,#f8fafc)"};

          min-height: 100vh;

          color: ${theme.colors.text.primary};

        }



        .content {

          padding: 25px;

          margin-left: 240px;

        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .content {
            margin-left: 0;
            padding: 15px;
          }
          
          .header {
            flex-direction: column;
            gap: 15px;
            text-align: center;
          }
          
          .hero {
            padding: 20px;
            margin-bottom: 20px;
          }
          
          .hero-stats {
            flex-direction: column;
            gap: 10px;
          }
          
          .stat-box {
            text-align: center;
          }
        }



        .header {

          display: flex;

          justify-content: space-between;

          align-items: center;

          margin-bottom: 20px;

        }



        .toggle {

          border: none;

          border-radius: 20px;

          padding: 6px 14px;

          background: ${theme.dark ? "#1e293b" : "#88888b"};

          cursor: pointer;

        }



        .hero {

          padding: 25px;

          border-radius: 16px;

          background: linear-gradient(135deg,#6366f1,#8b5cf6);

          color: white;

          margin-bottom: 25px;

          box-shadow: 0 15px 35px rgba(0,0,0,0.1);

        }



        .hero-stats {

          display: flex;

          gap: 15px;

          margin-top: 15px;

        }



        .stat-box {

          padding: 12px 16px;

          border-radius: 12px;

          background: rgba(255,255,255,0.25);

        }



        .stat-card {

          padding: 18px;

          border-radius: 14px;

          box-shadow: 0 8px 20px rgba(0,0,0,0.05);

          transition: 0.3s;

        }



        .stat-card:hover {

          transform: translateY(-5px);

        }



        .boards-section {

          padding: 20px;

          border-radius: 16px;

          background: ${theme.dark ? "#1e293b" : "#eaf4f8"};

        }

        /* Mobile Responsive for Boards Section */
        @media (max-width: 768px) {
          .boards-section {
            padding: 15px;
          }
          
          .boards-section .row {
            flex-direction: column;
            gap: 15px;
          }
          
          .boards-section .col-md-4 {
            width: 100%;
          }
        }



        .board-card {

          padding: 16px;

          border-radius: 12px;

          background: ${theme.dark ? "#0f172a" : "#f9fafb"};

          border: 1px solid ${theme.dark ? "#334155" : "#e5e7eb"};

          cursor: pointer;

          transition: 0.3s;

        }



        .board-card:hover {

          transform: translateY(-5px);

          box-shadow: 0 10px 20px rgba(0,0,0,0.08);

        }

      `}</style>



      <div className="d-flex dashboard">

        <Sidebar />



        <div className="flex-grow-1 content">



          {/* HEADER */}

          <div className="header">

            <div>

              <h4>Dashboard</h4>

              <small>Manage your workflow 🚀</small>

            </div>



            <button className="toggle" onClick={theme.toggleTheme}>
              {theme.dark ? "☀ Light" : "🌙 Dark"}
            </button>

          </div>



          {/* HERO */}

          <div className="hero">

            <h5>Welcome back 👋</h5>

            <p>Track → Manage → Complete your tasks efficiently</p>



            <div className="hero-stats">

              <div className="stat-box">

                <h5>{totalTasks}</h5>

                <small>Total Tasks</small>

              </div>



              <div className="stat-box">

                <h5>{completed}</h5>

                <small>Completed</small>

              </div>

            </div>

          </div>



          {/* STATS */}

          <div className="row mb-4">



            <div className="col-md-3">

              <div className="stat-card" style={{background:"#9cd2f6"}}>

                <h5>{totalBoards}</h5>

                <small style={{color:"#0b0b0c"}}>Boards</small>

              </div>

            </div>



            <div className="col-md-3">

              <div className="stat-card" style={{background:"#c49bee"}}>

                <h5>{totalTasks}</h5>

                <small style={{color:"#0e0d0f"}}>Tasks</small>

              </div>

            </div>



            <div className="col-md-3">

              <div className="stat-card" style={{background:"#e9c599"}}>

                <h5>{inProgress}</h5>

                <small style={{color:"#100f0e"}}>In Progress</small>

              </div>

            </div>



            <div className="col-md-3">

              <div className="stat-card" style={{background:"#91e2bc"}}>

                <h5>{completed}</h5>

                <small style={{color:"#161717"}}>Completed</small>

              </div>

            </div>



          </div>



          {/* BOARDS */}

          <div className="boards-section">

            <div className="d-flex justify-content-between mb-3">

              <h5>My Boards</h5>

              <div>

               

             

                <button

                  className="btn btn-primary"

                  onClick={() => setShowModal(true)}

                >

                  + Create Board

                </button>

              </div>

            </div>



            <div className="row">

              {boards.map((board) => {
                console.log('Rendering board:', board); // Debug each board
                return (
                <div className="col-md-4 mb-3" key={board.id}>
                  <div
                    className="board-card"
                    onClick={() => navigate(`/board/${board.id}`)}
                    style={{ position: 'relative' }}
                  >
                    <button
                      onClick={(e) => handleBoardDelete(board.id, e)}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '25px',
                        height: '25px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      title="Delete board"
                    >
                      ✕
                    </button>
                    <h6 style={{
                      margin: "0 0 10px 0",
                      fontSize: "16px",
                      fontWeight: "600",
                      color: "#111827"
                    }}>{board.name || 'No Name'}</h6>
                    <small style={{color:"#2563eb"}}>Open →</small>
                  </div>
                </div>
                );
              })}

            {!loading && boards.length === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '40px',
                color: '#6b7280'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                <h5>No boards yet</h5>
                <p>Create your first board to get started!</p>
              </div>
            )}

            </div>

          </div>



          {/* MODAL */}

          {showModal && (

            <div className="modal d-block" style={{ background: "rgba(0,0,0,0.4)" }}>

              <div className="modal-dialog">

                <div className="modal-content p-4">

                  <h5>Create Board</h5>



                  <input

                    className="form-control mb-3"

                    placeholder="Board name..."

                    value={boardName}

                    onChange={(e) => handleBoardNameChange(e.target.value)}

                    style={{ borderColor: errors.boardName ? '#ef4444' : undefined }}

                  />

                  {errors.boardName && (

                    <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-10px', marginBottom: '10px' }}>

                      {errors.boardName}

                    </div>

                  )}



                  <div className="d-flex justify-content-end gap-2">

                    <button

                      className="btn btn-outline-secondary"

                      onClick={() => setShowModal(false)}

                    >

                      Cancel

                    </button>



                    <button

                      className="btn btn-primary"

                      onClick={handleCreateBoard}

                    >

                      Create

                    </button>

                  </div>

                </div>

              </div>

            </div>

          )}



        </div>

      </div>

    </>

  );

}



export default Dashboard;