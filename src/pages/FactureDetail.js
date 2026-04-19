import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getFactureById, updateFacture, deleteFacture, getClients, getArticles } from "../services/firebaseService";
import { generateInvoicePDF } from "../utils/pdfGenerator";
import { useAuth } from "../contexts/AuthContext";

export default function FactureDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const [facture, setFacture] = useState(null);
  const [clients, setClients] = useState({});
  const [articles, setArticles] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const loadData = async () => {
      const f = await getFactureById(id);
      const c = await getClients();
      const a = await getArticles();
      
      // Convert Firebase articles object to array
      const articlesArray = Object.entries(a || {}).map(([id, article]) => ({ id, ...article }));
      
      setFacture(f);
      setClients(c);
      setArticles(articlesArray);
      setEditData(f);
    };
    loadData();
  }, [id]);

  const handleUpdate = async () => {
    await updateFacture(id, editData);
    setFacture(editData);
    setIsEditing(false);
    alert("Invoice updated!");
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this invoice?")) {
      await deleteFacture(id);
      navigate("/factures");
    }
  };

  if (!facture) return <div style={{ color: "#ffffff", padding: "120px 80px" }}>Loading...</div>;

  const client = clients[facture.client_id];
  const isAdmin = role === "admin";

  const handleDownloadPDF = () => {
    generateInvoicePDF(facture, client, articles);
  };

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
        INVOICE #{facture.number || id}
      </h1>

      {!isEditing ? (
        <div>
          <div style={{ 
            background: "rgba(20, 20, 25, 0.6)",
            backdropFilter: "blur(20px)",
            borderRadius: 16,
            padding: 40,
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
            marginBottom: 40
          }}>
            <h2 style={{ 
              fontSize: 24, 
              fontWeight: 300, 
              marginBottom: 30,
              opacity: 0.8
            }}>
              CLIENT INFORMATION
            </h2>
            {client && (
              <>
                <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12 }}><strong>Name:</strong> {client.nom}</p>
                <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Email:</strong> {client.email}</p>
                <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Phone:</strong> {client.tel}</p>
                <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 0, opacity: 0.8 }}><strong>Address:</strong> {client.adresse}</p>
              </>
            )}
          </div>

          <div style={{ 
            background: "rgba(20, 20, 25, 0.6)",
            backdropFilter: "blur(20px)",
            borderRadius: 16,
            padding: 40,
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
            marginBottom: 40
          }}>
            <h2 style={{ 
              fontSize: 24, 
              fontWeight: 300, 
              marginBottom: 30,
              opacity: 0.8
            }}>
              ARTICLES
            </h2>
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
                    Article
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
                    Quantity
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
                    Unit Price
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
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {facture.articles && facture.articles.map((line, index) => {
                  const article = articles.find(a => a.id == line.article_id);
                  return (
                    <tr key={index} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                      <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>
                        {article ? article.designation : "N/A"}
                      </td>
                      <td style={{ padding: 20, fontSize: 16, fontWeight: 300, opacity: 0.8 }}>{line.qte}</td>
                      <td style={{ padding: 20, fontSize: 16, fontWeight: 300, opacity: 0.8 }}>
                        {article ? article.prix_unitaire : 0} DH
                      </td>
                      <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>
                        {article ? article.prix_unitaire * line.qte : 0} DH
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ 
            background: "rgba(20, 20, 25, 0.6)",
            backdropFilter: "blur(20px)",
            borderRadius: 16,
            padding: 40,
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
            marginBottom: 40
          }}>
            <h2 style={{ 
              fontSize: 24, 
              fontWeight: 300, 
              marginBottom: 30,
              opacity: 0.8
            }}>
              TOTALS
            </h2>
            <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Total HT:</strong> {facture.total_ht} DH</p>
            <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>VAT:</strong> {facture.tva} DH</p>
            <p style={{ fontSize: 24, fontWeight: 200, letterSpacing: -1, marginBottom: 0 }}>
              <strong>Total TTC:</strong> {facture.total_ttc} DH
            </p>
          </div>

          <div style={{ 
            background: "rgba(20, 20, 25, 0.6)",
            backdropFilter: "blur(20px)",
            borderRadius: 16,
            padding: 40,
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
            marginBottom: 40
          }}>
            <h2 style={{ 
              fontSize: 24, 
              fontWeight: 300, 
              marginBottom: 30,
              opacity: 0.8
            }}>
              STATUS & PAYMENT
            </h2>
            <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Status:</strong> {facture.statut}</p>
            <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Creation Date:</strong> {new Date(facture.date_creation).toLocaleDateString()}</p>
            {facture.deposit_date && <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Deposit Date:</strong> {facture.deposit_date}</p>}
            {facture.collection_date && <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Collection Date:</strong> {facture.collection_date}</p>}
            {facture.transfer_type && <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}><strong>Transfer Type:</strong> {facture.transfer_type}</p>}
            <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 0, opacity: 0.8 }}><strong>Validated by admin:</strong> {facture.validated_by_admin ? "Yes" : "No"}</p>
          </div>

          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <button 
              onClick={handleDownloadPDF} 
              style={{ 
                padding: "16px 32px",
                background: "rgba(0, 212, 255, 0.1)",
                backdropFilter: "blur(10px)",
                color: "#00d4ff",
                border: "1px solid rgba(0, 212, 255, 0.2)",
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 300,
                letterSpacing: 1,
                cursor: "pointer",
                transition: "all 0.3s ease"
              }}
              onMouseOver={(e) => {
                e.target.style.background = "rgba(0, 212, 255, 0.2)";
              }}
              onMouseOut={(e) => {
                e.target.style.background = "rgba(0, 212, 255, 0.1)";
              }}
            >
              Download PDF
            </button>
            <button 
              onClick={() => facture.validated_by_admin ? setIsEditing(true) : navigate(`/factureForme?edit=${id}`)}
              style={{ 
                padding: "16px 32px",
                background: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                color: "#ffffff",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: 12,
                fontSize: 16,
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
              {facture.validated_by_admin ? (isAdmin ? "Admin Edit" : "Edit Collection Date") : "Edit"}
            </button>
            {!facture.validated_by_admin && (
              <button 
                onClick={handleDelete} 
                style={{ 
                  padding: "16px 32px",
                  background: "rgba(220, 53, 69, 0.1)",
                  backdropFilter: "blur(10px)",
                  color: "#ff6b6b",
                  border: "1px solid rgba(220, 53, 69, 0.2)",
                  borderRadius: 12,
                  fontSize: 16,
                  fontWeight: 300,
                  letterSpacing: 1,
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
            )}
            <button 
              onClick={() => navigate("/factures")} 
              style={{ 
                padding: "16px 32px",
                background: "rgba(255, 255, 255, 0.05)",
                backdropFilter: "blur(10px)",
                color: "#ffffff",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: 12,
                fontSize: 16,
                fontWeight: 300,
                letterSpacing: 1,
                cursor: "pointer",
                transition: "all 0.3s ease"
              }}
              onMouseOver={(e) => {
                e.target.style.background = "rgba(255, 255, 255, 0.08)";
              }}
              onMouseOut={(e) => {
                e.target.style.background = "rgba(255, 255, 255, 0.05)";
              }}
            >
              Back
            </button>
          </div>
        </div>
      ) : (
        <div style={{ 
          background: "rgba(255, 255, 255, 0.03)",
          backdropFilter: "blur(20px)",
          borderRadius: 24,
          padding: 40,
          border: "1px solid rgba(255, 255, 255, 0.1)"
        }}>
          <h2 style={{ 
            fontSize: 24, 
            fontWeight: 300, 
            marginBottom: 30,
            opacity: 0.8
          }}>
            {facture.validated_by_admin ? (isAdmin ? "ADMIN EDIT - VALIDATED INVOICE" : "EDIT COLLECTION DATE") : "EDIT INVOICE"}
          </h2>
          
          {/* Admin-only fields for validated invoices */}
          {facture.validated_by_admin && isAdmin && (
            <>
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Status</label>
                <select
                  value={editData.statut}
                  onChange={(e) => setEditData({ ...editData, statut: e.target.value })}
                  style={{ 
                    width: "100%",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.05)",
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
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                >
                  <option value="Pending" style={{ background: "#1a1a3e", color: "#ffffff" }}>Pending</option>
                  <option value="Paid" style={{ background: "#1a1a3e", color: "#ffffff" }}>Paid</option>
                  <option value="Rejected" style={{ background: "#1a1a3e", color: "#ffffff" }}>Rejected</option>
                </select>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Deposit Date</label>
                <input
                  type="date"
                  value={editData.deposit_date || ""}
                  onChange={(e) => setEditData({ ...editData, deposit_date: e.target.value })}
                  style={{ 
                    width: "100%",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.05)",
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
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Transfer Type</label>
                <select
                  value={editData.transfer_type || ""}
                  onChange={(e) => setEditData({ ...editData, transfer_type: e.target.value })}
                  style={{ 
                    width: "100%",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.05)",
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
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                >
                  <option value="" style={{ background: "#1a1a3e", color: "#ffffff" }}>Select transfer type</option>
                  <option value="Cash" style={{ background: "#1a1a3e", color: "#ffffff" }}>Cash</option>
                  <option value="Bank Transfer" style={{ background: "#1a1a3e", color: "#ffffff" }}>Bank Transfer</option>
                  <option value="Check" style={{ background: "#1a1a3e", color: "#ffffff" }}>Check</option>
                  <option value="Credit Card" style={{ background: "#1a1a3e", color: "#ffffff" }}>Credit Card</option>
                </select>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Comments / Notes</label>
                <textarea
                  value={editData.comments || ""}
                  onChange={(e) => setEditData({ ...editData, comments: e.target.value })}
                  placeholder="Add any comments or notes..."
                  style={{ 
                    width: "100%",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    borderRadius: 12,
                    color: "#ffffff",
                    fontSize: 16,
                    fontWeight: 300,
                    letterSpacing: 0.5,
                    outline: "none",
                    transition: "all 0.3s ease",
                    minHeight: "100px",
                    resize: "vertical"
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "rgba(0, 212, 255, 0.5)";
                    e.target.style.background = "rgba(255, 255, 255, 0.08)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "rgba(255, 255, 255, 0.1)";
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
              </div>
            </>
          )}

          {!facture.validated_by_admin && (
            <>
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Status</label>
                <select
                  value={editData.statut}
                  onChange={(e) => setEditData({ ...editData, statut: e.target.value })}
                  style={{ 
                    width: "100%",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.05)",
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
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                >
                  <option value="Pending" style={{ background: "#1a1a3e", color: "#ffffff" }}>Pending</option>
                  <option value="Paid" style={{ background: "#1a1a3e", color: "#ffffff" }}>Paid</option>
                  <option value="Rejected" style={{ background: "#1a1a3e", color: "#ffffff" }}>Rejected</option>
                </select>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Deposit Date</label>
                <input
                  type="date"
                  value={editData.deposit_date || ""}
                  onChange={(e) => setEditData({ ...editData, deposit_date: e.target.value })}
                  style={{ 
                    width: "100%",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.05)",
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
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Transfer Type</label>
                <select
                  value={editData.transfer_type || ""}
                  onChange={(e) => setEditData({ ...editData, transfer_type: e.target.value })}
                  style={{ 
                    width: "100%",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.05)",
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
                    e.target.style.background = "rgba(255, 255, 255, 0.05)";
                  }}
                >
                  <option value="" style={{ background: "#1a1a3e", color: "#ffffff" }}>-- Select --</option>
                  <option value="Wire Transfer" style={{ background: "#1a1a3e", color: "#ffffff" }}>Wire Transfer</option>
                  <option value="Cash" style={{ background: "#1a1a3e", color: "#ffffff" }}>Cash</option>
                  <option value="Check" style={{ background: "#1a1a3e", color: "#ffffff" }}>Check</option>
                  <option value="Credit Card" style={{ background: "#1a1a3e", color: "#ffffff" }}>Credit Card</option>
                </select>
              </div>
            </>
          )}

          <div style={{ marginBottom: facture.validated_by_admin ? 30 : 20 }}>
            <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Collection Date</label>
            <input
              type="date"
              value={editData.collection_date || ""}
              onChange={(e) => setEditData({ ...editData, collection_date: e.target.value })}
              style={{ 
                width: "100%",
                padding: "16px 20px",
                background: "rgba(255, 255, 255, 0.05)",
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
                e.target.style.background = "rgba(255, 255, 255, 0.05)";
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 16 }}>
            <button 
              onClick={handleUpdate} 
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
                transition: "all 0.3s ease"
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
              Save
            </button>
            <button 
              onClick={() => setIsEditing(false)} 
              style={{ 
                padding: "16px 32px",
                background: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                color: "#ffffff",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                borderRadius: 12,
                fontSize: 16,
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
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
