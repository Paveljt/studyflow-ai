import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from "react-router-dom";

import DashboardPage from "./pages/DashboardPage";
import CoursesPage from "./pages/CoursesPage";
import AssignmentsPage from "./pages/AssignmentsPage";
import FocusPage from "./pages/FocusPage";
import ExamsPage from "./pages/ExamsPage";
import StudyPlanPage from "./pages/StudyPlanPage";
import TodayPlanPage from "./pages/TodayPlanPage";
import ProgressPage from "./pages/ProgressPage";
import AIPlannerPage from "./pages/AIPlannerPage";
import ChatTutorPage from "./pages/ChatTutorPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import LandingPage from "./pages/LandingPage";

import "./App.css";

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user"));
  });

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    //window.location.href = "/login";
    window.location.href = "/welcome";
  };

  const ProtectedRoute = ({ children }) => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    //return savedUser ? children : <Navigate to="/login" />;
    return savedUser ? children : <Navigate to="/welcome" />;
  };

  return (
    <Router>
      <Routes>
        <Route path="/welcome" element={user ? <navigate to="/" /> : <LandingPage/>} />
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/register" element={<RegisterPage setUser={setUser} />} />
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/register" element={<RegisterPage setUser={setUser} />} />

        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <div className={darkMode ? "app dark" : "app"}>
                <aside className="sidebar">
                  <h2>StudyFlow AI</h2>

                  {user && <p className="user-info">Hi, {user.name}</p>}

                  <Link to="/">Dashboard</Link>
                  <Link to="/courses">Courses</Link>
                  <Link to="/assignments">Assignments</Link>
                  <Link to="/exams">Exams</Link>
                  <Link to="/study-plan">Study Plan</Link>
                  <Link to="/today">Today’s Plan</Link>
                  <Link to="/focus">Focus Timer</Link>
                  <Link to="/progress">Progress</Link>
                  <Link to="/ai-planner">AI Planner</Link>
                  <Link to="/chat-tutor">AI Chat Tutor</Link>

                  <button
                    className="dark-btn"
                    onClick={() => setDarkMode(!darkMode)}
                  >
                    {darkMode ? "Light Mode" : "Dark Mode"}
                  </button>

                  <button className="logout-btn" onClick={logout}>
                    Logout
                  </button>
                </aside>

                <main className="content">
                  <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/courses" element={<CoursesPage />} />
                    <Route path="/assignments" element={<AssignmentsPage />} />
                    <Route path="/exams" element={<ExamsPage />} />
                    <Route path="/study-plan" element={<StudyPlanPage />} />
                    <Route path="/today" element={<TodayPlanPage />} />
                    <Route path="/focus" element={<FocusPage />} />
                    <Route path="/progress" element={<ProgressPage />} />
                    <Route path="/ai-planner" element={<AIPlannerPage />} />
                    <Route path="/chat-tutor" element={<ChatTutorPage />} />
                  </Routes>
                </main>
              </div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;