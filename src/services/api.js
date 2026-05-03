import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Attach token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  console.log('API Request:', config.method?.toUpperCase(), config.url); // Debug log
  console.log('Token found:', !!token); // Debug log
  if (token) {
    config.headers.Authorization = `Token ${token}`; 
    console.log('Authorization header set:', config.headers.Authorization); // Debug log
    // 👉 If using JWT → use: Bearer ${token}
  }
  return config;
});

// ✅ Add response interceptor for debugging
API.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.method?.toUpperCase(), response.config.url, response.status); // Debug log
    return response;
  },
  (error) => {
    console.error('API Error:', error.config?.method?.toUpperCase(), error.config?.url, error.response?.status); // Debug log
    console.error('Error details:', error.response?.data); // Debug log
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => API.post("/register/", data),
  login: (data) => API.post("/login/", data),
};

export const boardAPI = {
  getBoards: () => API.get("/boards/"),

  createBoard: (data) => API.post("/boards/create/", data),

  getBoard: (id) => API.get(`/boards/${id}/`),   

  getBoardTasks: (id) => API.get(`/tasks/board/${id}/`), 

  deleteBoard: (id) => API.delete(`/boards/delete/${id}/`), 
};


export const dashboardAPI = {
  getStats: () => API.get("/dashboard/stats/"),
};


export const taskAPI = {
  getTasks: () => API.get("/tasks/"),

  createTask: (data) => API.post("/tasks/create/", data),

  updateTask: (id, data) => API.put(`/tasks/update/${id}/`, data),

  deleteTask: (id) => API.delete(`/tasks/delete/${id}/`),

  updateTaskStatus: (id, status) =>
    API.patch(`/tasks/update-status/${id}/`, { status }), 
};

export default API;