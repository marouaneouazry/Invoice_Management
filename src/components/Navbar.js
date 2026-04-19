import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <nav style={{ 
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      padding: "16px 40px",
      background: "rgba(15, 15, 35, 0.7)",
      backdropFilter: "blur(20px)",
      borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center",
      zIndex: 1000
    }}>
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        {user && (
          <>
            <Link 
              to="/" 
              style={{ 
                color: "#ffffff",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.8,
                transition: "opacity 0.3s ease"
              }}
              onMouseOver={(e) => e.target.style.opacity = "1"}
              onMouseOut={(e) => e.target.style.opacity = "0.8"}
            >
              Dashboard
            </Link>
            <Link 
              to="/clients" 
              style={{ 
                color: "#ffffff",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.8,
                transition: "opacity 0.3s ease"
              }}
              onMouseOver={(e) => e.target.style.opacity = "1"}
              onMouseOut={(e) => e.target.style.opacity = "0.8"}
            >
              Clients
            </Link>
            <Link 
              to="/factures" 
              style={{ 
                color: "#ffffff",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.8,
                transition: "opacity 0.3s ease"
              }}
              onMouseOver={(e) => e.target.style.opacity = "1"}
              onMouseOut={(e) => e.target.style.opacity = "0.8"}
            >
              Invoices
            </Link>
            <Link 
              to="/factureForme" 
              style={{ 
                color: "#ffffff",
                textDecoration: "none",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.8,
                transition: "opacity 0.3s ease"
              }}
              onMouseOver={(e) => e.target.style.opacity = "1"}
              onMouseOut={(e) => e.target.style.opacity = "0.8"}
            >
              Create Invoice
            </Link>
            {isAdmin && (
              <>
                <span style={{ color: "rgba(255, 255, 255, 0.2)" }}>|</span>
                <Link 
                  to="/admin/dashboard" 
                  style={{ 
                    color: "#00d4ff",
                    textDecoration: "none",
                    fontSize: 14,
                    fontWeight: 300,
                    letterSpacing: 1,
                    transition: "opacity 0.3s ease"
                  }}
                  onMouseOver={(e) => e.target.style.opacity = "0.7"}
                  onMouseOut={(e) => e.target.style.opacity = "1"}
                >
                  Admin Dashboard
                </Link>
                <Link 
                  to="/admin/articles" 
                  style={{ 
                    color: "#ffffff",
                    textDecoration: "none",
                    fontSize: 14,
                    fontWeight: 300,
                    letterSpacing: 1,
                    opacity: 0.8,
                    transition: "opacity 0.3s ease"
                  }}
                  onMouseOver={(e) => e.target.style.opacity = "1"}
                  onMouseOut={(e) => e.target.style.opacity = "0.8"}
                >
                  Articles
                </Link>
                <Link 
                  to="/admin/categories" 
                  style={{ 
                    color: "#ffffff",
                    textDecoration: "none",
                    fontSize: 14,
                    fontWeight: 300,
                    letterSpacing: 1,
                    opacity: 0.8,
                    transition: "opacity 0.3s ease"
                  }}
                  onMouseOver={(e) => e.target.style.opacity = "1"}
                  onMouseOut={(e) => e.target.style.opacity = "0.8"}
                >
                  Categories
                </Link>
                <Link 
                  to="/admin/validation" 
                  style={{ 
                    color: "#ffffff",
                    textDecoration: "none",
                    fontSize: 14,
                    fontWeight: 300,
                    letterSpacing: 1,
                    opacity: 0.8,
                    transition: "opacity 0.3s ease"
                  }}
                  onMouseOver={(e) => e.target.style.opacity = "1"}
                  onMouseOut={(e) => e.target.style.opacity = "0.8"}
                >
                  Validation
                </Link>
              </>
            )}
          </>
        )}
      </div>
      <div>
        {user ? (
          <button 
            onClick={logout} 
            style={{ 
              padding: "8px 20px",
              background: "rgba(255, 255, 255, 0.1)",
              backdropFilter: "blur(10px)",
              color: "#ffffff",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: 8,
              fontSize: 14,
              fontWeight: 300,
              letterSpacing: 1,
              cursor: "pointer",
              transition: "all 0.3s ease"
            }}
            onMouseOver={(e) => {
              e.target.style.background = "rgba(255, 255, 255, 0.15)";
            }}
            onMouseOut={(e) => {
              e.target.style.background = "rgba(255, 255, 255, 0.1)";
            }}
          >
            Logout
          </button>
        ) : (
          <Link 
            to="/login" 
            style={{ 
              color: "#ffffff",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 300,
              letterSpacing: 1
            }}
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}