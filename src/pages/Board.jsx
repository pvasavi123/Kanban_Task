import React, { useState, useEffect, useContext } from "react";
import { useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { boardAPI, taskAPI } from "../services/api";
import { ThemeContext } from "../context/ThemeContext";

function Board() {
  const { id } = useParams();
  const theme = useContext(ThemeContext);

  const [boards, setBoards] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [dragTask, setDragTask] = useState(null);

  const [taskData, setTaskData] = useState({
    title: "",
    description: "",
    priority: "Low",
    date: "",
    status: "todo",
    id: null,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState({ todo: [], progress: [], done: [] });

  useEffect(() => {
    fetchBoardData();
  }, [id]);

  const fetchBoardData = async () => {
    try {
      setLoading(true);
      
      // Fetch board details
      const boardResponse = await boardAPI.getBoard(id);
      console.log('Board data:', boardResponse.data); // Debug log
      setBoard(boardResponse.data);
      
      // Fetch board tasks
      const tasksResponse = await boardAPI.getBoardTasks(id);
      console.log('Raw tasks data:', tasksResponse.data); // Debug log
      const tasksData = tasksResponse.data;
      
      // Organize tasks by status
      const organizedTasks = {
        todo: tasksData.filter(task => task.status === 'todo'),
        progress: tasksData.filter(task => task.status === 'progress'),
        done: tasksData.filter(task => task.status === 'done')
      };
      console.log('Organized tasks:', organizedTasks); // Debug log
      setTasks(organizedTasks);
      
    } catch (error) {
      console.error('Failed to fetch board data:', error);
      // Show error instead of fallback to prevent data leakage
      setBoard(null);
      setTasks({ todo: [], progress: [], done: [] });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex" style={{ background: "#f5f7fb", minHeight: "100vh" }}>
        <Sidebar />
        <div className="flex-grow-1 p-4" style={{marginLeft: "240px"}}>
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading board...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!board) return <h3>Board not found</h3>;

  // ✅ SAVE DATA (removed localStorage for user isolation)
  const saveBoards = (updated) => {
    setBoards(updated);
  };

  // ✅ VALIDATE TASK
  const validateTask = () => {
    const newErrors = {};
    
    if (!taskData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (taskData.title.trim().length < 2) {
      newErrors.title = 'Title must be at least 2 characters';
    } else if (taskData.title.trim().length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }
    
    if (taskData.description && taskData.description.trim().length > 500) {
      newErrors.description = 'Description must be less than 500 characters';
    }
    
    if (taskData.date && new Date(taskData.date) < new Date().setHours(0,0,0,0)) {
      newErrors.date = 'Date cannot be in the past';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ✅ CREATE / EDIT TASK
  const handleSaveTask = async () => {
    if (!validateTask()) {
      return;
    }

    try {
      let taskPayload = {
        title: taskData.title.trim(),
        description: taskData.description,
        priority: taskData.priority,
        status: taskData.status,
        due_date: taskData.date || null,
        board: parseInt(id)  // Ensure board ID is an integer
      };

      console.log('Creating task with payload:', taskPayload); // Debug log

      if (editMode) {
        // Update existing task
        await taskAPI.updateTask(taskData.id, taskPayload);
        
        // Refresh tasks
        fetchBoardData();
      } else {
        // Create new task
        const response = await taskAPI.createTask(taskPayload);
        console.log('Task created response:', response.data); // Debug log
        
        // Refresh tasks
        fetchBoardData();
      }

      setShowModal(false);
      setEditMode(false);
      setTaskData({
        title: "",
        description: "",
        priority: "Low",
        date: "",
        status: "todo",
        id: null,
      });
      setErrors({});
      
    } catch (error) {
      setErrors({ 
        general: error.response?.data?.message || 'Failed to save task. Please try again.' 
      });
    }
  };

  const handleTaskDataChange = (field, value) => {
    setTaskData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // ❌ DELETE
  const deleteTask = async (taskId, column) => {
    try {
      await taskAPI.deleteTask(taskId);
      // Refresh tasks
      fetchBoardData();
    } catch (error) {
      console.error('Failed to delete task:', error);
      // Removed localStorage fallback for user isolation
    }
  };

  // 🔥 DRAG START
  const onDragStart = (task, col) => {
    setDragTask({ ...task, from: col });
  };

  // 🔥 DROP
  const onDrop = async (col) => {
    if (!dragTask) return;

    try {
      // Update task status via API
      await taskAPI.updateTaskStatus(dragTask.id, col);
      
      // Refresh tasks
      fetchBoardData();
      setDragTask(null);
    } catch (error) {
      console.error('Failed to update task status:', error);
      // Removed localStorage fallback for user isolation
      setDragTask(null);
    }
  };

  const allowDrop = (e) => e.preventDefault();

  const getPriorityColor = (p) => {
    if (p === "High") return "#ef4444";
    if (p === "Medium") return "#f59e0b";
    return "#10b981";
  };

  return (
    <>
      <style>{`
        @media (max-width: 768px) {
          .flex-grow-1 {
            margin-left: 0 !important;
            padding: 15px !important;
          }
          
          .d-flex.justify-content-between {
            flex-direction: column;
            gap: 15px;
            text-align: center;
          }
          
          .row {
            flex-direction: column;
            gap: 15px;
          }
          
          .col-md-4 {
            width: 100%;
            margin-bottom: 15px;
          }
        }
        
        @media (max-width: 576px) {
          .flex-grow-1 {
            padding: 10px !important;
          }
        }
      `}</style>
      <div className="d-flex" style={{ background: "#f5f7fb", minHeight: "100vh" }}>
        <Sidebar />

        <div className="flex-grow-1 p-4" style={{marginLeft: "240px"}}>

          {/* HEADER */}
          <div className="d-flex justify-content-between mb-4">
          <div style={{
            background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
            color: "white",
            padding: "12px 20px",
            borderRadius: "12px"
          }}>
            <h5>{board.name}</h5>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            + Add Task
          </button>
        </div>

        {/* COLUMNS */}
        <div className="row">

        {["todo", "progress", "done"].map((col, i) => {
  const colors = ["#eaf4ff", "#fff7e6", "#eafaf1"];
  const borderColors = ["#3b82f6", "#f59e0b", "#10b981"];
  const titles = ["To Do", "In Progress", "Done"];

  return (
    <div className="col-md-4" key={col}>
      <div
        onDrop={() => onDrop(col)}
        onDragOver={allowDrop}
        style={{
          background: "#ffffff",
          borderRadius: "16px",
          padding: "15px",
          minHeight: "520px",
          borderTop: `4px solid ${borderColors[i]}`,
          boxShadow: "0 6px 18px rgba(0,0,0,0.05)"
        }}
      >
        {/* 🔹 HEADER */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px"
          }}
        >
          <span style={{
            fontWeight: "600",
            color: "#111",
            fontSize: "15px"
          }}>
            {titles[i]}
          </span>

          <span style={{
            background: colors[i],
            padding: "4px 10px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "600",
            color: borderColors[i]
          }}>
            {tasks[col].length}
          </span>
        </div>

        {/* 🔹 TASKS */}
        {tasks[col].map((task) => (
          <div
            key={task.id}
            draggable
            onDragStart={() => onDragStart(task, col)}
            style={{
              background: "#fff",
              borderRadius: "12px",
              padding: "14px",
              marginBottom: "12px",
              boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
              border: "1px solid #f1f1f1",
              position: "relative",
              transition: "0.2s"
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "translateY(-3px)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.transform = "translateY(0)")
            }
          >

            {/* ❌ DELETE */}
            <span
              onClick={() => deleteTask(task.id, col)}
              style={{
                position: "absolute",
                top: "8px",
                right: "10px",
                color: "#ef4444",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "16px"
              }}
            >
              ✕
            </span>

            {/* TITLE */}
            <h6 style={{
              fontWeight: "600",
              color: "#111827",
              marginBottom: "6px"
            }}>
              {task.title}
            </h6>

            {/* DESCRIPTION */}
            <p style={{
              fontSize: "13px",
              color: "#6b7280",
              marginBottom: "10px"
            }}>
              {task.description || "No description"}
            </p>

            {/* META */}
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "10px"
            }}>
              {/* PRIORITY */}
              <span style={{
                padding: "4px 10px",
                borderRadius: "8px",
                fontSize: "12px",
                fontWeight: "600",
                color: "#fff",
                background:
                  task.priority === "High"
                    ? "#ef4444"
                    : task.priority === "Medium"
                    ? "#f59e0b"
                    : "#10b981"
              }}>
                {task.priority}
              </span>

              {/* DATE */}
              <span style={{
                fontSize: "12px",
                color: "#9ca3af"
              }}>
                📅 {task.due_date || "No date"}
              </span>
            </div>

            {/* EDIT BUTTON */}
            <button
              onClick={() => {
                setTaskData({
                  ...task,
                  date: task.due_date || ""
                });
                setEditMode(true);
                setShowModal(true);
              }}
              style={{
                width: "100%",
                border: "none",
                background: "#6366f1",
                color: "#fff",
                padding: "7px",
                borderRadius: "8px",
                fontSize: "13px",
                fontWeight: "500",
                cursor: "pointer"
              }}
            >
              Edit Task
            </button>

          </div>
        ))}
      </div>
    </div>
  );
})}

        </div>

      </div>

      {/* MODAL */}
    {/* MODAL */}
{showModal && (
  <div style={{
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  }}>
    <div style={{
      width: "400px",
      background: "white",
      padding: "20px",
      borderRadius: "12px",
      position: "relative",   // ✅ added
      boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
    }}>

      {/* ❌ CLOSE BUTTON */}
      <span
        onClick={() => {
          setShowModal(false);
          setEditMode(false);
        }}
        style={{
          position: "absolute",
          top: "10px",
          right: "15px",
          fontSize: "18px",
          fontWeight: "bold",
          color: "#ef4444",
          cursor: "pointer"
        }}
      >
        ✕
      </span>

     <h5 style={{ color: "#111" }}>
  {editMode ? "Edit Task" : "Add Task"}
</h5>

      <input
        className="form-control mb-2"
        placeholder="Title"
        value={taskData.title}
        onChange={(e) => handleTaskDataChange('title', e.target.value)}
        style={{ borderColor: errors.title ? '#ef4444' : undefined }}
      />
      {errors.title && (
        <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-5px', marginBottom: '5px' }}>
          {errors.title}
        </div>
      )}

      <textarea
        className="form-control mb-2"
        placeholder="Description"
        value={taskData.description}
        onChange={(e) => handleTaskDataChange('description', e.target.value)}
        style={{ borderColor: errors.description ? '#ef4444' : undefined }}
      />
      {errors.description && (
        <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-5px', marginBottom: '5px' }}>
          {errors.description}
        </div>
      )}

      <select
        className="form-control mb-2"
        value={taskData.priority}
        onChange={(e) =>
          setTaskData({ ...taskData, priority: e.target.value })
        }
      >
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>

      <input
        type="date"
        className="form-control mb-2"
        value={taskData.date}
        onChange={(e) => handleTaskDataChange('date', e.target.value)}
        style={{ borderColor: errors.date ? '#ef4444' : undefined }}
      />
      {errors.date && (
        <div style={{ color: '#ef4444', fontSize: '12px', marginTop: '-5px', marginBottom: '5px' }}>
          {errors.date}
        </div>
      )}

      <select
        className="form-control mb-3"
        value={taskData.status}
        onChange={(e) =>
          setTaskData({ ...taskData, status: e.target.value })
        }
      >
        <option value="todo">To Do</option>
        <option value="progress">In Progress</option>
        <option value="done">Done</option>
      </select>

      <button
        className="btn btn-success w-100"
        onClick={handleSaveTask}
      >
        {editMode ? "Update Task" : "Create Task"}
      </button>

    </div>
  </div>
)}
    </div>
    </>
  );
}

export default Board;