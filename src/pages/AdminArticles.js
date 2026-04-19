import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getArticles, deleteArticle, updateArticle, getCategories } from "../services/firebaseService";

export default function AdminArticles() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editArticle, setEditArticle] = useState(null);
  const [editFormData, setEditFormData] = useState({
    designation: "",
    prix_unitaire: "",
    categorie_id: ""
  });
  const [sortField, setSortField] = useState("designation");
  const [sortDirection, setSortDirection] = useState("asc");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const a = await getArticles();
    const c = await getCategories();
    
    // Convert Firebase objects to arrays
    const articlesArray = Object.entries(a || {}).map(([id, article]) => ({ id, ...article }));
    const categoriesArray = Object.entries(c || {}).map(([id, category]) => ({ id, ...category }));
    
    setArticles(articlesArray);
    setCategories(categoriesArray);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const sortArticles = (articles) => {
    const sorted = [...articles].sort((a, b) => {
      let valueA, valueB;
      
      if (sortField === "designation") {
        valueA = a.designation || "";
        valueB = b.designation || "";
      } else if (sortField === "prix_unitaire") {
        valueA = a.prix_unitaire || 0;
        valueB = b.prix_unitaire || 0;
      } else if (sortField === "categorie_id") {
        valueA = a.categorie_id || "";
        valueB = b.categorie_id || "";
      } else {
        return 0;
      }

      if (valueA < valueB) return sortDirection === "asc" ? -1 : 1;
      if (valueA > valueB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  };

  const sortedArticles = sortArticles(articles.filter(article => {
    const searchLower = searchTerm.toLowerCase();
    const category = categories.find(c => String(c.id) === String(article.categorie_id));
    return (
      (article.designation && article.designation.toLowerCase().includes(searchLower)) ||
      (article.id && article.id.toLowerCase().includes(searchLower)) ||
      (article.prix_unitaire && article.prix_unitaire.toString().includes(searchLower)) ||
      (category && category.nom.toLowerCase().includes(searchLower))
    );
  }));

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this article?")) {
      await deleteArticle(id);
      loadData();
    }
  };

  const handleEdit = (article) => {
    setEditArticle(article);
    setEditFormData({
      designation: article.designation,
      prix_unitaire: article.prix_unitaire,
      categorie_id: article.categorie_id
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    await updateArticle(editArticle.id, {
      designation: editFormData.designation,
      prix_unitaire: parseFloat(editFormData.prix_unitaire),
      categorie_id: parseInt(editFormData.categorie_id)
    });
    setEditArticle(null);
    setEditFormData({ designation: "", prix_unitaire: "", categorie_id: "" });
    loadData();
  };

  const handleCancelEdit = () => {
    setEditArticle(null);
    setEditFormData({ designation: "", prix_unitaire: "", categorie_id: "" });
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
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 60 }}>
        <h1 style={{
          fontSize: 48,
          fontWeight: 200,
          letterSpacing: -2,
          marginBottom: 0
        }}>
          ARTICLES MANAGEMENT
        </h1>
        <Link
          to="/articleForm"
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
          Add Article
        </Link>
      </div>

      <div style={{
        marginBottom: 40
      }}>
        <input
          type="text"
          placeholder="Search articles..."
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

      {editArticle && (
        <div style={{ 
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 40,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
          marginBottom: 40,
          border: "1px solid rgba(0, 212, 255, 0.3)"
        }}>
          <h2 style={{ 
            fontSize: 24, 
            fontWeight: 300, 
            marginBottom: 30,
            opacity: 0.8
          }}>
            EDIT ARTICLE
          </h2>
          <form onSubmit={handleUpdate} style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Designation</label>
              <input
                type="text"
                value={editFormData.designation}
                onChange={(e) => setEditFormData({ ...editFormData, designation: e.target.value })}
                required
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
            <div style={{ flex: 1, minWidth: 150 }}>
              <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Unit Price</label>
              <input
                type="number"
                value={editFormData.prix_unitaire}
                onChange={(e) => setEditFormData({ ...editFormData, prix_unitaire: e.target.value })}
                required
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
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Category</label>
              <select
                value={editFormData.categorie_id}
                onChange={(e) => setEditFormData({ ...editFormData, categorie_id: e.target.value })}
                required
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
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id} style={{ background: "#1a1a3e", color: "#ffffff" }}>{cat.nom}</option>
                ))}
              </select>
            </div>
            <button 
              type="submit" 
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
              Update
            </button>
            <button 
              type="button"
              onClick={handleCancelEdit}
              style={{ 
                padding: "16px 32px",
                background: "rgba(220, 53, 69, 0.1)",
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
              Cancel
            </button>
          </form>
        </div>
      )}

      <div style={{ 
        background: "rgba(255, 255, 255, 0.03)",
        backdropFilter: "blur(20px)",
        borderRadius: 24,
        padding: 40,
        border: "1px solid rgba(255, 255, 255, 0.1)"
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
                ID
              </th>
              <th 
                onClick={() => handleSort("designation")}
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
                Designation {sortField === "designation" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th 
                onClick={() => handleSort("prix_unitaire")}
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
                Unit Price {sortField === "prix_unitaire" && (sortDirection === "asc" ? "↑" : "↓")}
              </th>
              <th 
                onClick={() => handleSort("categorie_id")}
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
                Category {sortField === "categorie_id" && (sortDirection === "asc" ? "↑" : "↓")}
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
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedArticles.map(article => {
              const category = categories.find(c => String(c.id) === String(article.categorie_id));
              return (
                <tr key={article.id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>{article.id}</td>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>{article.designation}</td>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>{article.prix_unitaire} DH</td>
                  <td style={{ padding: 20, fontSize: 16, fontWeight: 300, opacity: 0.8 }}>{category ? category.nom : "N/A"}</td>
                  <td style={{ padding: 20 }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        onClick={() => handleEdit(article)}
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
                          transition: "all 0.3s ease"
                        }}
                        onMouseOver={(e) => {
                          e.target.style.background = "rgba(0, 212, 255, 0.2)";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.background = "rgba(0, 212, 255, 0.1)";
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(article.id)}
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
