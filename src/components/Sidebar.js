import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Sidebar() {
  const location = useLocation();
  const { user, role, isAdmin, logout } = useAuth();

  const menuItems = [
    { path: "/", label: "Dashboard" },
    { path: "/factures", label: "Invoices" },
    { path: "/clients", label: "Clients" },
    { path: "/factureForme", label: "Create Invoice" },
  ];

  const adminMenuItems = [
    { path: "/admin/dashboard", label: "Statistics" },
    { path: "/admin/articles", label: "Articles" },
    { path: "/admin/categories", label: "Categories" },
    { path: "/admin/users", label: "Users" },
    { path: "/admin/validation", label: "Validation" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div style={{
      width: "200px",
      minHeight: "100vh",
      background: "rgba(10, 10, 10, 0.95)",
      backdropFilter: "blur(20px)",
      borderRight: "1px solid rgba(255, 255, 255, 0.05)",
      padding: "24px 16px",
      position: "fixed",
      left: 0,
      top: 0,
      zIndex: 1000,
      backgroundImage: `
        linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)
      `,
      backgroundSize: "30px 30px, 30px 30px"
    }}>
      {/* Branding */}
      <div style={{ marginBottom: 32 }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 8
        }}>
          <div style={{
            width: 32,
            height: 32,
            background: "linear-gradient(135deg, #00d4ff, #7b2ff7)",
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 700,
            color: "#ffffff"
          }}>
            I
          </div>
          <span style={{
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: 0.3,
            color: "#ffffff",
            lineHeight: 1
          }}>
            Invoice Manager
          </span>
        </div>
      </div>

      {/* Menu */}
      <nav>
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {menuItems.map((item) => (
            <li key={item.path} style={{ marginBottom: 4 }}>
              <Link
                to={item.path}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 400,
                  letterSpacing: 0.2,
                  color: isActive(item.path) ? "#ffffff" : "rgba(255, 255, 255, 0.6)",
                  textDecoration: "none",
                  background: isActive(item.path) 
                    ? "rgba(255, 255, 255, 0.1)" 
                    : "transparent",
                  borderLeft: isActive(item.path) 
                    ? "3px solid #00d4ff" 
                    : "3px solid transparent",
                  transition: "all 0.3s ease"
                }}
                onMouseOver={(e) => {
                  if (!isActive(item.path)) {
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                    e.target.style.color = "#ffffff";
                  }
                }}
                onMouseOut={(e) => {
                  if (!isActive(item.path)) {
                    e.target.style.background = "transparent";
                    e.target.style.color = "rgba(255, 255, 255, 0.6)";
                  }
                }}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {isAdmin && (
          <div style={{ marginTop: 24 }}>
            <p style={{
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: 0.8,
              color: "rgba(255, 255, 255, 0.4)",
              marginBottom: 12,
              textTransform: "uppercase"
            }}>
              Admin
            </p>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {adminMenuItems.map((item) => (
                <li key={item.path} style={{ marginBottom: 4 }}>
                  <Link
                    to={item.path}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "10px 12px",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: 400,
                      letterSpacing: 0.2,
                      color: isActive(item.path) ? "#ffffff" : "rgba(255, 255, 255, 0.6)",
                      textDecoration: "none",
                      background: isActive(item.path) 
                        ? "rgba(255, 255, 255, 0.1)" 
                        : "transparent",
                      borderLeft: isActive(item.path) 
                        ? "3px solid #7b2ff7" 
                        : "3px solid transparent",
                      transition: "all 0.3s ease"
                    }}
                    onMouseOver={(e) => {
                      if (!isActive(item.path)) {
                        e.target.style.background = "rgba(255, 255, 255, 0.05)";
                        e.target.style.color = "#ffffff";
                      }
                    }}
                    onMouseOut={(e) => {
                      if (!isActive(item.path)) {
                        e.target.style.background = "transparent";
                        e.target.style.color = "rgba(255, 255, 255, 0.6)";
                      }
                    }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </div>
  );
}
