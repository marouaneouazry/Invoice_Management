import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminArticles from "./pages/AdminArticles";
import AdminCategories from "./pages/AdminCategories";
import AdminUsers from "./pages/AdminUsers";
import AdminValidation from "./pages/AdminValidation";
import Clients from "./pages/Clients";
import ClientDetail from "./pages/ClientDetail";
import ClientForm from "./pages/ClientForm";
import ArticleForm from "./pages/ArticleForm";
import Factures from "./pages/Factures";
import FactureDetail from "./pages/FactureDetail";
import Sidebar from "./components/Sidebar";
import FactureForm from "./pages/FactureForme";
import Login from "./pages/Login";

function AppContent() {
  const { logout } = useAuth();

  return (
    <>
      <button
        onClick={logout}
        style={{
          position: "fixed",
          top: 20,
          right: 20,
          width: 36,
          height: 36,
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: "50%",
          color: "rgba(255, 255, 255, 0.7)",
          fontSize: 16,
          cursor: "pointer",
          transition: "all 0.3s ease",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 2000,
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.3)"
        }}
        onMouseOver={(e) => {
          e.target.style.background = "rgba(220, 53, 69, 0.2)";
          e.target.style.borderColor = "rgba(220, 53, 69, 0.3)";
          e.target.style.color = "#ff6b6b";
          e.target.style.boxShadow = "0 4px 16px rgba(220, 53, 69, 0.3)";
        }}
        onMouseOut={(e) => {
          e.target.style.background = "rgba(20, 20, 25, 0.6)";
          e.target.style.borderColor = "rgba(255, 255, 255, 0.1)";
          e.target.style.color = "rgba(255, 255, 255, 0.7)";
          e.target.style.boxShadow = "0 4px 16px rgba(0, 0, 0, 0.3)";
        }}
      >
        ⏻
      </button>
      <div style={{ display: "flex" }}>
        <Sidebar />
        <div style={{ marginLeft: "200px", flex: 1 }}>
          <Routes>
            <Route path="/" element={<UserDashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/clients/:id" element={<ClientDetail />} />
            <Route path="/clientForm" element={<ClientForm />} />
            <Route path="/factures" element={<Factures />} />
            <Route path="/factures/:id" element={<FactureDetail />} />
            <Route path="/factureForme" element={<FactureForm />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/articles" element={<AdminArticles />} />
            <Route path="/articleForm" element={<ArticleForm />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/validation" element={<AdminValidation />} />
          </Routes>
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppContent />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;