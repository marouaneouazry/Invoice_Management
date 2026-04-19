import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFactures, getClients } from "../services/firebaseService";

export default function Factures() {
  const [factures, setFactures] = useState({});
  const [clients, setClients] = useState({});
  const [sortField, setSortField] = useState("date_creation");
  const [sortDirection, setSortDirection] = useState("desc");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const loadData = async () => {
      const f = await getFactures();
      const c = await getClients();
      setFactures(f || {});
      setClients(c || {});
    };
    
    loadData();
  }, []);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortInvoices = (invoices) => {
    const sorted = [...invoices].sort((a, b) => {
      let valueA, valueB;
      
      if (sortField === "date_creation") {
        valueA = new Date(a[1].date_creation);
        valueB = new Date(b[1].date_creation);
      } else if (sortField === "total_ttc") {
        valueA = a[1].total_ttc || 0;
        valueB = b[1].total_ttc || 0;
      } else if (sortField === "statut") {
        valueA = a[1].statut || "";
        valueB = b[1].statut || "";
      } else {
        return 0;
      }

      if (valueA < valueB) return sortDirection === "asc" ? -1 : 1;
      if (valueA > valueB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  };

  const factureArray = sortInvoices(Object.entries(factures).filter(([id, f]) => {
    const searchLower = searchTerm.toLowerCase();
    const client = f.client_id ? Object.entries(clients).find(([clientId]) => String(clientId) === String(f.client_id)) : null;
    const clientName = client ? client[1].nom.toLowerCase() : "";
    return (
      (f.number && f.number.toString().toLowerCase().includes(searchLower)) ||
      (id && id.toLowerCase().includes(searchLower)) ||
      (f.statut && f.statut.toLowerCase().includes(searchLower)) ||
      clientName.includes(searchLower)
    );
  }));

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
      <h1 style={{ 
        fontSize: 48, 
        fontWeight: 200, 
        letterSpacing: -2,
        marginBottom: 60
      }}>
        INVOICES
      </h1>

      <div style={{
        marginBottom: 40
      }}>
        <input
          type="text"
          placeholder="Search invoices..."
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
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ 
                padding: 20, 
                textAlign: "left",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.6,
                borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
              }}>
                NUMBER
              </th>
              <th style={{ 
                padding: 20, 
                textAlign: "left",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.6,
                borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
              }}>
                CLIENT
              </th>
              <th 
                onClick={() => handleSort("date_creation")}
                style={{ 
                  padding: 20, 
                  textAlign: "left",
                  fontSize: 14,
                  fontWeight: 300,
                  letterSpacing: 1,
                  opacity: 0.6,
                  borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                  cursor: "pointer",
                  userSelect: "none"
                }}
              >
                DATE {sortField === "date_creation" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th 
                onClick={() => handleSort("total_ttc")}
                style={{ 
                  padding: 20, 
                  textAlign: "left",
                  fontSize: 14,
                  fontWeight: 300,
                  letterSpacing: 1,
                  opacity: 0.6,
                  borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                  cursor: "pointer",
                  userSelect: "none"
                }}
              >
                TOTAL TTC {sortField === "total_ttc" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th 
                onClick={() => handleSort("statut")}
                style={{ 
                  padding: 20, 
                  textAlign: "left",
                  fontSize: 14,
                  fontWeight: 300,
                  letterSpacing: 1,
                  opacity: 0.6,
                  borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                  cursor: "pointer",
                  userSelect: "none"
                }}
              >
                STATUS {sortField === "statut" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th style={{ 
                padding: 20, 
                textAlign: "left",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.6,
                borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
              }}>
                ACTION
              </th>
            </tr>
          </thead>
          <tbody>
            {factureArray.map(([id, f]) => (
              <tr key={id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>
                  {f.number || id}
                </td>
                <td style={{ padding: 20, fontSize: 16, fontWeight: 300, opacity: 0.8 }}>
                  {(() => {
                    if (!f.client_id) return "N/A";
                    const client = Object.entries(clients).find(([clientId]) => String(clientId) === String(f.client_id));
                    return client ? client[1].nom : "N/A";
                  })()}
                </td>
                <td style={{ padding: 20, fontSize: 16, fontWeight: 300, opacity: 0.8 }}>
                  {new Date(f.date_creation).toLocaleDateString()}
                </td>
                <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>
                  {f.total_ttc} DH
                </td>
                <td style={{ padding: 20 }}>
                  <span style={{
                    padding: "8px 16px",
                    borderRadius: 20,
                    fontSize: 14,
                    fontWeight: 300,
                    letterSpacing: 0.5,
                    color: "#ffffff",
                    background: f.statut === "Paid" ? "rgba(40, 167, 69, 0.2)" : f.statut === "Rejected" ? "rgba(220, 53, 69, 0.2)" : "rgba(255, 193, 7, 0.2)",
                    border: f.statut === "Paid" ? "1px solid rgba(40, 167, 69, 0.3)" : f.statut === "Rejected" ? "1px solid rgba(220, 53, 69, 0.3)" : "1px solid rgba(255, 193, 7, 0.3)"
                  }}>
                    {f.statut}
                  </span>
                </td>
                <td style={{ padding: 20 }}>
                  <Link 
                    to={`/factures/${id}`}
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
                    View Details
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}