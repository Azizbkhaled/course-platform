import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth, dashboardPath } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherCoursePage from "./pages/TeacherCoursePage";
import StudentCoursePage from "./pages/StudentCoursePage";
import TeacherCoursesPage from "./pages/TeacherCoursesPage";
import CatalogPage from "./pages/CatalogPage";

// the page map: address -> what to show
export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? dashboardPath(user) : "/login"} replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/enseignant" element={
        <ProtectedRoute role="enseignant"><TeacherDashboard /></ProtectedRoute>
      } />
      <Route path="/enseignant/cours" element={
        <ProtectedRoute role="enseignant"><TeacherCoursesPage /></ProtectedRoute>
      } />
      <Route path="/enseignant/cours/:id" element={
        <ProtectedRoute role="enseignant"><TeacherCoursePage /></ProtectedRoute>
      } />
      <Route path="/etudiant" element={
        <ProtectedRoute role="etudiant"><StudentDashboard /></ProtectedRoute>
      } />
      <Route path="/catalogue" element={
        <ProtectedRoute role="etudiant"><CatalogPage /></ProtectedRoute>
      } />
      <Route path="/etudiant/cours/:id" element={
        <ProtectedRoute role="etudiant"><StudentCoursePage /></ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
