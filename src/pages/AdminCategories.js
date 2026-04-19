import { useEffect, useState } from "react";
import { getCategories, addCategory, deleteCategory, updateCategory } from "../services/firebaseService";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ nom: "" });
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({ nom: "", vat_rate: 0.2 });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const c = await getCategories();
    // Convert Firebase object to array
    const categoriesArray = Object.entries(c || {}).map(([id, category]) => ({ id, ...category }));
    setCategories(categoriesArray);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addCategory(formData);
      setFormData({ nom: "" });
      loadCategories();
      alert("Category added successfully!");
    } catch (error) {
      alert("Error adding category");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      try {
        await deleteCategory(id);
        loadCategories();
      } catch (error) {
        alert("Error deleting category");
      }
    }
  };

  const handleEdit = (category) => {
    setEditId(category.id);
    setEditData({ nom: category.nom, vat_rate: category.vat_rate || 0.2 });
  };

  const handleSaveEdit = async () => {
    if (editId) {
      await updateCategory(editId, editData);
      setEditId(null);
      setEditData({ nom: "", vat_rate: 0.2 });
      loadCategories();
    }
  };

  const handleCancelEdit = () => {
    setEditId(null);
    setEditData({ nom: "", vat_rate: 0.2 });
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
        CATEGORIES MANAGEMENT
      </h1>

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
          ADD CATEGORY
        </h2>
        <form onSubmit={handleSubmit} style={{ display: "flex", gap: 16, alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Name</label>
            <input
              type="text"
              value={formData.nom}
              onChange={(e) => setFormData({ nom: e.target.value })}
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
            Add
          </button>
        </form>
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
                Name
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
                VAT Rate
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
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>
                  {editId === c.id ? (
                    <input
                      type="text"
                      value={editData.nom}
                      onChange={(e) => setEditData({ ...editData, nom: e.target.value })}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        background: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid rgba(0, 212, 255, 0.3)",
                        borderRadius: 8,
                        color: "#ffffff",
                        fontSize: 14
                      }}
                    />
                  ) : (
                    c.nom
                  )}
                </td>
                <td style={{ padding: 20, fontSize: 16, fontWeight: 300 }}>
                  {editId === c.id ? (
                    <input
                      type="number"
                      step="0.01"
                      value={editData.vat_rate}
                      onChange={(e) => setEditData({ ...editData, vat_rate: parseFloat(e.target.value) || 0 })}
                      style={{
                        width: "80px",
                        padding: "8px 12px",
                        background: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid rgba(0, 212, 255, 0.3)",
                        borderRadius: 8,
                        color: "#ffffff",
                        fontSize: 14
                      }}
                    />
                  ) : (
                    `${(c.vat_rate || 0.2) * 100}%`
                  )}
                </td>
                <td style={{ padding: 20 }}>
                  {editId === c.id ? (
                    <>
                      <button
                        onClick={handleSaveEdit}
                        style={{
                          padding: "8px 16px",
                          background: "rgba(40, 167, 69, 0.1)",
                          backdropFilter: "blur(10px)",
                          color: "#28a745",
                          border: "1px solid rgba(40, 167, 69, 0.2)",
                          borderRadius: 8,
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                          marginRight: 8
                        }}
                        onMouseOver={(e) => {
                          e.target.style.background = "rgba(40, 167, 69, 0.2)";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.background = "rgba(40, 167, 69, 0.1)";
                        }}
                      >
                        Save
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        style={{
                          padding: "8px 16px",
                          background: "rgba(255, 193, 7, 0.1)",
                          backdropFilter: "blur(10px)",
                          color: "#ffc107",
                          border: "1px solid rgba(255, 193, 7, 0.2)",
                          borderRadius: 8,
                          cursor: "pointer",
                          transition: "all 0.3s ease"
                        }}
                        onMouseOver={(e) => {
                          e.target.style.background = "rgba(255, 193, 7, 0.2)";
                        }}
                        onMouseOut={(e) => {
                          e.target.style.background = "rgba(255, 193, 7, 0.1)";
                        }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEdit(c)}
                        style={{
                          padding: "8px 16px",
                          background: "rgba(0, 212, 255, 0.1)",
                          backdropFilter: "blur(10px)",
                          color: "#00d4ff",
                          border: "1px solid rgba(0, 212, 255, 0.2)",
                          borderRadius: 8,
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                          marginRight: 8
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
                        onClick={() => handleDelete(c.id)}
                        style={{
                          padding: "8px 16px",
                          background: "rgba(220, 53, 69, 0.1)",
                          backdropFilter: "blur(10px)",
                          color: "#dc3545",
                          border: "1px solid rgba(220, 53, 69, 0.2)",
                          borderRadius: 8,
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
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
