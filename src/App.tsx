import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// Context Providers
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./contexts/ThemeContext";

// Protected Route wrapper
import ProtectedRoute from "./components/ProtectedRoute";

// Layout + Pages
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import TimetableViewer from "./components/TimetableViewer";
import ClassroomManagement from "./components/ClassroomManagement";
import SubjectManagement from "./components/SubjectManagement";
import FacultyManagement from "./components/FacultyManagement";
import BatchManagement from "./components/BatchManagement";
import BreakManagement from "./components/BreakManagement";

// Public Pages
import LandingPage from "./components/LandingPage";
import ForgotPassword from "./components/ForgotPassword";
import Login from "./components/Login";
import SignUp from "./components/SignUp";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            {/* Protected Routes */}
            <Route
              path="/app"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="timetables" element={<TimetableViewer />} />
              <Route path="classrooms" element={<ClassroomManagement />} />
              <Route path="subjects" element={<SubjectManagement />} />
              <Route path="faculty" element={<FacultyManagement />} />
              <Route path="batches" element={<BatchManagement />} />
              <Route path="breaks" element={<BreakManagement />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
