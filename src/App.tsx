import { Route, Routes, Navigate } from "react-router";
import LoginPage from "./pages/LoginPage";
import DriverPage from "./pages/DriverPage";
import CustomerPage from "./pages/CustomerPage";
import AdminPage from "./pages/AdminPage";
import { ProtectedRoute } from "./auth/ProtectedRoute";
function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/driver"
        element={
          <ProtectedRoute role="Driver">
            <DriverPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer"
        element={
          <ProtectedRoute role="Customer">
            <CustomerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="Admin">
            <AdminPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
