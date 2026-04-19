import { useEffect, useState } from "react";
import { getFactures, updateFacture, getClients } from "../services/firebaseService";

export default function AdminValidation() {
  const [factures, setFactures] = useState({});
  const [clients, setClients] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const f = await getFactures();
    const c = await getClients();
    
    setFactures(f || {});
    setClients(c || {});
  };

  const handleApprove = async (id) => {
    if (window.confirm("Validate this invoice?")) {
      const facture = factures[id];
      await updateFacture(id, { ...facture, validated_by_admin: true, statut: "Paid" });
      loadData();
    }
  };

  const handleReject = async (id) => {
    if (window.confirm("Reject this invoice?")) {
      const facture = factures[id];
      await updateFacture(id, { ...facture, validated_by_admin: false, statut: "Rejected" });
      loadData();
    }
  };

  const factureArray = Object.entries(factures);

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
        INVOICE VALIDATION
      </h1>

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
              <th style={{ 
                padding: 20, 
                textAlign: "left",
                fontSize: 14,
                fontWeight: 300,
                letterSpacing: 1,
                opacity: 0.6,
                borderBottom: "1px solid rgba(255, 255, 255, 0.1)"
              }}>
                DATE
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
                TOTAL TTC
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
                STATUS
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
                VALIDATED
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
                ACTIONS
              </th>
            </tr>
          </thead>
          <tbody>
            {factureArray.map(([id, f]) => {
              const client = clients[f.client_id];
              return (
                <tr key={id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>{f.number || id}</td>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300, opacity: 0.8 }}>{client ? client.nom : "N/A"}</td>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300, opacity: 0.8 }}>
                    {new Date(f.date_creation).toLocaleDateString()}
                  </td>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>{f.total_ttc} DH</td>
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
                    {f.validated_by_admin ? "✓" : "✗"}
                  </td>
                  <td style={{ padding: 20 }}>
                    {!f.validated_by_admin && f.statut !== "Rejected" && (
                      <>
                        <button
                          onClick={() => handleApprove(id)}
                          style={{ 
                            padding: "8px 16px",
                            background: "rgba(40, 167, 69, 0.1)",
                            backdropFilter: "blur(10px)",
                            color: "#28a745",
                            border: "1px solid rgba(40, 167, 69, 0.2)",
                            borderRadius: 8,
                            fontSize: 14,
                            fontWeight: 300,
                            letterSpacing: 0.5,
                            cursor: "pointer",
                            marginRight: 8,
                            transition: "all 0.3s ease"
                          }}
                          onMouseOver={(e) => {
                            e.target.style.background = "rgba(40, 167, 69, 0.2)";
                          }}
                          onMouseOut={(e) => {
                            e.target.style.background = "rgba(40, 167, 69, 0.1)";
                          }}
                        >
                          Validate
                        </button>
                        <button
                          onClick={() => handleReject(id)}
                          style={{ 
                            padding: "8px 16px",
                            background: "rgba(220, 53, 69, 0.1)",
                            backdropFilter: "blur(10px)",
                            color: "#dc3545",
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
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
