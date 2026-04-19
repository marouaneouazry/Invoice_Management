import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getClients, deleteClient } from "../services/firebaseService";

export default function Clients() {
  const [clients, setClients] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  const loadClients = () => {
    getClients().then((data) => setClients(data || {}));
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleDelete = async (id) => {
    await deleteClient(id);
    loadClients();
  };

  const filteredClients = Object.entries(clients).filter(([id, c]) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      (c.nom && c.nom.toLowerCase().includes(searchLower)) ||
      (c.email && c.email.toLowerCase().includes(searchLower)) ||
      (c.tel && c.tel.toLowerCase().includes(searchLower))
    );
  });

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0A0A0A",
      backgroundImage: `
        radial-gradient(circle at 20% 50%, rgba(0, 212, 255, 0.03) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(123, 47, 247, 0.03) 0%, transparent 50%),
        linear-gradient(rgba(255, 255, 255, 0.02) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.02) 1px, transparent 1px)
      `,
      backgroundSize: "100% 100%, 100% 100%, 50px 50px, 50px 50px",
      backgroundPosition: "0 0, 0 0, 0 0, 0 0",
      padding: "60px 80px 60px",
      color: "#ffffff"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 60 }}>
        <h1 style={{
          fontSize: 48,
          fontWeight: 200,
          letterSpacing: -2,
          marginBottom: 0
        }}>
          CLIENTS
        </h1>
        <Link
          to="/clientForm"
          style={{
            padding: "16px 32px",
            background: "linear-gradient(135deg, #00d4ff, #7b2ff7)",
            color: "#ffffff",
            border: "none",
            borderRadius: 12,
            fontSize: 16,
            fontWeight: 300,
            letterSpacing: 1,
            cursor: "pointer",
            transition: "all 0.3s ease",
            textDecoration: "none"
          }}
          onMouseOver={(e) => {
            e.target.style.transform = "translateY(-2px)";
            e.target.style.boxShadow = "0 8px 30px rgba(0, 212, 255, 0.4)";
          }}
          onMouseOut={(e) => {
            e.target.style.transform = "translateY(0)";
            e.target.style.boxShadow = "none";
          }}
        >
          Add Client
        </Link>
      </div>

      <div style={{
        marginBottom: 40
      }}>
        <input
          type="text"
          placeholder="Search clients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: "100%",
            padding: "16px 20px",
            background: "rgba(20, 20, 25, 0.6)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: 12,
            color: "#ffffff",
            fontSize: 16,
            fontWeight: 300,
            letterSpacing: 0.5,
            outline: "none",
            transition: "all 0.3s ease"
          }}
          onFocus={(e) => {
            e.target.style.borderColor = "rgba(0, 212, 255, 0.5)";
            e.target.style.background = "rgba(255, 255, 255, 0.08)";
          }}
          onBlur={(e) => {
            e.target.style.borderColor = "rgba(255, 255, 255, 0.1)";
            e.target.style.background = "rgba(20, 20, 25, 0.6)";
          }}
        />
      </div>

      <div style={{ 
        background: "rgba(20, 20, 25, 0.6)",
        backdropFilter: "blur(20px)",
        borderRadius: 16,
        padding: 40,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
      }}>
        <h2 style={{ 
          fontSize: 24, 
          fontWeight: 300, 
          marginBottom: 30,
          opacity: 0.8
        }}>
          CLIENT LIST
        </h2>
        <ul style={{ listStyle: "none", padding: 0 }}>
          {filteredClients.map(([id, c]) => (
            <li key={id} style={{ 
              padding: "20px",
              marginBottom: "16px",
              background: "rgba(255, 255, 255, 0.02)",
              borderRadius: 12,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              border: "1px solid rgba(255, 255, 255, 0.05)"
            }}>
              <div>
                <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 8 }}>{c.nom}</p>
                <p style={{ fontSize: 14, fontWeight: 300, opacity: 0.6, marginBottom: 4 }}>{c.email}</p>
                <p style={{ fontSize: 14, fontWeight: 300, opacity: 0.6, marginBottom: 4 }}>{c.tel}</p>
                <p style={{ fontSize: 14, fontWeight: 300, opacity: 0.6 }}>{c.adresse}</p>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Link 
                  to={`/clients/${id}`}
                  style={{ 
                    padding: "8px 16px",
                    background: "rgba(0, 212, 255, 0.1)",
                    backdropFilter: "blur(10px)",
                    color: "#00d4ff",
                    border: "1px solid rgba(0, 212, 255, 0.2)",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 300,
                    letterSpacing: 0.5,
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    textDecoration: "none",
                    display: "inline-block"
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = "rgba(0, 212, 255, 0.2)";
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = "rgba(0, 212, 255, 0.1)";
                  }}
                >
                  Edit
                </Link>
                <button 
                  onClick={() => handleDelete(id)}
                  style={{ 
                    padding: "8px 16px",
                    background: "rgba(220, 53, 69, 0.1)",
                    backdropFilter: "blur(10px)",
                    color: "#ff6b6b",
                    border: "1px solid rgba(220, 53, 69, 0.2)",
                    borderRadius: 8,
                    fontSize: 14,
                    fontWeight: 300,
                    letterSpacing: 0.5,
                    cursor: "pointer",
                    transition: "all 0.3s ease"
                  }}
                  onMouseOver={(e) => {
                    e.target.style.background = "rgba(220, 53, 69, 0.2)";
                  }}
                  onMouseOut={(e) => {
                    e.target.style.background = "rgba(220, 53, 69, 0.1)";
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}