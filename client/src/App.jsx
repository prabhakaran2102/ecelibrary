import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

// Layouts
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

// Pages - Auth
import LoginSelection from './pages/auth/LoginSelection';
import StudentLogin from './pages/auth/StudentLogin';
import AdminLogin from './pages/auth/AdminLogin';
import StudentRegister from './pages/auth/StudentRegister';

// Pages - Student
import StudentDashboard from './pages/student/StudentDashboard';
import BrowseBooks from './pages/student/BrowseBooks';
import MyRequests from './pages/student/MyRequests';
import MyBooks from './pages/student/MyBooks';
import StudentProfile from './pages/student/StudentProfile';

// Pages - Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageBooks from './pages/admin/ManageBooks';
import RequestManagement from './pages/admin/RequestManagement';
import BorrowedBooks from './pages/admin/BorrowedBooks';
import Reports from './pages/admin/Reports';
import LibrarySettings from './pages/admin/LibrarySettings';

// Protected Route Component
const ProtectedRoute = ({ children, roleRequired }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/" replace />;
  if (roleRequired && user.role !== roleRequired) {
    // Redirect wrong roles to their respective dashboards
    return user.role === 'ADMIN' ? <Navigate to="/admin/dashboard" /> : <Navigate to="/student/dashboard" />;
  }

  return children;
};

function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null; // Wait for initial auth check

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={user ? <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard'} /> : <LoginSelection />} />
      <Route path="/login/student" element={<StudentLogin />} />
      <Route path="/login/admin" element={<AdminLogin />} />
      <Route path="/register" element={<StudentRegister />} />

      {/* Student Routes */}
      <Route path="/student" element={<ProtectedRoute roleRequired="STUDENT"><StudentLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="browse" element={<BrowseBooks />} />
        <Route path="requests" element={<MyRequests />} />
        <Route path="my-books" element={<MyBooks />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute roleRequired="ADMIN"><AdminLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="books" element={<ManageBooks />} />
        <Route path="requests" element={<RequestManagement />} />
        <Route path="borrowed" element={<BorrowedBooks />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<LibrarySettings />} />
      </Route>

      {/* Catch All */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
