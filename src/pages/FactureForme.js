import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getArticles, getCategories, getClients, addFacture, getFactureById, updateFacture } from "../services/firebaseService";
import { useAuth } from "../contexts/AuthContext";

export default function FactureForm() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const editId = searchParams.get("edit");
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [lines, setLines] = useState([]);
  const [status, setStatus] = useState("Pending");
  const [depositDate, setDepositDate] = useState("");
  const [collectionDate, setCollectionDate] = useState("");
  const [transferType, setTransferType] = useState("");
  const [calcMethod, setCalcMethod] = useState("standard");
  const [globalDiscount, setGlobalDiscount] = useState(0);
  const [globalDiscountType, setGlobalDiscountType] = useState("percentage");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const a = await getArticles();
      const c = await getCategories();
      const cl = await getClients();
      
      // Convert Firebase objects to arrays
      const articlesArray = Object.entries(a || {}).map(([id, article]) => ({ id, ...article }));
      const categoriesArray = Object.entries(c || {}).map(([id, category]) => ({ id, ...category }));
      
      setArticles(articlesArray);
      setCategories(categoriesArray);
      setClients(cl || {});

      // Load existing invoice data if editing
      if (editId) {
        setLoading(true);
        const facture = await getFactureById(editId);
        if (facture) {
          setSelectedClient(facture.client_id || "");
          setLines(facture.articles || []);
          setStatus(facture.statut || "Pending");
          setDepositDate(facture.deposit_date || "");
          setCollectionDate(facture.collection_date || "");
          setTransferType(facture.transfer_type || "");
          setCalcMethod(facture.calc_method || "standard");
          setGlobalDiscount(facture.global_discount || 0);
          setGlobalDiscountType(facture.global_discount_type || "percentage");
        }
        setLoading(false);
      }
    };
    loadData();
  }, [editId]);

  const addLine = () => {
    setLines([...lines, { article_id: "", qte: 1, discount: 0 }]);
  };

  const updateLine = (index, field, value) => {
    const newLines = [...lines];
    newLines[index][field] = value;
    setLines(newLines);
  };

  const calcTotal = () => {
    let total = 0;
    let totalTva = 0;

    if (calcMethod === "category_vat") {
      // Calculate by category with variable VAT rates
      lines.forEach((l) => {
        const article = articles.find(a => a.id == l.article_id);
        if (article) {
          const category = categories.find(c => c.id === article.categorie_id);
          const vatRate = category ? (category.vat_rate || 0.2) : 0.2;
          const lineTotal = article.prix_unitaire * l.qte;
          total += lineTotal;
          totalTva += lineTotal * vatRate;
        }
      });
    } else if (calcMethod === "line_discount") {
      // Calculate with line discounts
      lines.forEach((l) => {
        const article = articles.find(a => a.id == l.article_id);
        if (article) {
          const lineTotal = article.prix_unitaire * l.qte;
          const discount = l.discount || 0;
          const discountedTotal = lineTotal - (lineTotal * discount / 100);
          total += discountedTotal;
        }
      });
      totalTva = total * 0.2;
    } else if (calcMethod === "global_discount") {
      // Calculate with global discount
      lines.forEach((l) => {
        const article = articles.find(a => a.id == l.article_id);
        if (article) {
          total += article.prix_unitaire * l.qte;
        }
      });
      
      // Apply global discount
      const discountAmount = globalDiscountType === "percentage" 
        ? total * globalDiscount / 100 
        : globalDiscount;
      total -= discountAmount;
      totalTva = total * 0.2;
    } else {
      // Standard calculation
      lines.forEach((l) => {
        const article = articles.find(a => a.id == l.article_id);
        if (article) {
          total += article.prix_unitaire * l.qte;
        }
      });
      totalTva = total * 0.2;
    }

    const ttc = total + totalTva;

    return { total, tva: totalTva, ttc };
  };

  const { total, tva, ttc } = calcTotal();

  const handleSave = async () => {
    const facture = {
      client_id: selectedClient,
      articles: lines,
      total_ht: total,
      tva: tva,
      total_ttc: ttc,
      statut: status,
      deposit_date: depositDate || null,
      collection_date: collectionDate || null,
      transfer_type: transferType || null,
      calc_method: calcMethod,
      global_discount: calcMethod === "global_discount" ? globalDiscount : null,
      global_discount_type: calcMethod === "global_discount" ? globalDiscountType : null,
      created_by: user?.uid || null
    };

    if (editId) {
      // Update existing invoice - preserve original number, date, and validation status
      const existingFacture = await getFactureById(editId);
      await updateFacture(editId, {
        ...facture,
        number: existingFacture.number,
        date_creation: existingFacture.date_creation,
        validated_by_admin: existingFacture.validated_by_admin
      });
      alert("Invoice updated!");
      navigate(`/factures/${editId}`);
    } else {
      // Create new invoice
      await addFacture({
        ...facture,
        number: Date.now(),
        date_creation: new Date().toISOString(),
        validated_by_admin: false
      });
      alert("Invoice saved!");
      setSelectedClient("");
      setLines([]);
      setStatus("Pending");
      setDepositDate("");
      setCollectionDate("");
      setTransferType("");
      setCalcMethod("standard");
      setGlobalDiscount(0);
      setGlobalDiscountType("percentage");
    }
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
        {editId ? "EDIT INVOICE" : "CREATE INVOICE"}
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
          CLIENT
        </h2>
        <select 
          value={selectedClient} 
          onChange={(e) => setSelectedClient(e.target.value)}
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
          <option value="" style={{ background: "#1a1a3e", color: "#ffffff" }}>-- Select client --</option>
          {Object.entries(clients).map(([id, c]) => (
            <option key={id} value={id} style={{ background: "#1a1a3e", color: "#ffffff" }}>{c.nom}</option>
          ))}
        </select>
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
          CALCULATION METHOD
        </h2>
        <div style={{ display: "flex", gap: 24, marginBottom: 20, flexWrap: "wrap" }}>
          <label style={{ fontSize: 16, fontWeight: 300, display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="radio"
              value="standard"
              checked={calcMethod === "standard"}
              onChange={(e) => setCalcMethod(e.target.value)}
              style={{ width: 18, height: 18, accentColor: "#00d4ff" }}
            />
            Standard (20% VAT)
          </label>
          <label style={{ fontSize: 16, fontWeight: 300, display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="radio"
              value="line_discount"
              checked={calcMethod === "line_discount"}
              onChange={(e) => setCalcMethod(e.target.value)}
              style={{ width: 18, height: 18, accentColor: "#00d4ff" }}
            />
            Line Discount
          </label>
          <label style={{ fontSize: 16, fontWeight: 300, display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="radio"
              value="global_discount"
              checked={calcMethod === "global_discount"}
              onChange={(e) => setCalcMethod(e.target.value)}
              style={{ width: 18, height: 18, accentColor: "#00d4ff" }}
            />
            Global Discount
          </label>
          <label style={{ fontSize: 16, fontWeight: 300, display: "flex", alignItems: "center", gap: 8 }}>
            <input
              type="radio"
              value="category_vat"
              checked={calcMethod === "category_vat"}
              onChange={(e) => setCalcMethod(e.target.value)}
              style={{ width: 18, height: 18, accentColor: "#00d4ff" }}
            />
            Category VAT
          </label>
        </div>
        {calcMethod === "global_discount" && (
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <input
              type="number"
              value={globalDiscount}
              onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
              placeholder="Discount amount"
              style={{ 
                width: "150px",
                padding: "12px 16px",
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: 8,
                color: "#ffffff",
                fontSize: 14,
                fontWeight: 300,
                outline: "none"
              }}
            />
            <select
              value={globalDiscountType}
              onChange={(e) => setGlobalDiscountType(e.target.value)}
              style={{ 
                padding: "12px 16px",
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: 8,
                color: "#ffffff",
                fontSize: 14,
                fontWeight: 300,
                outline: "none"
              }}
            >
              <option value="percentage" style={{ background: "#1a1a3e", color: "#ffffff" }}>Percentage (%)</option>
              <option value="fixed" style={{ background: "#1a1a3e", color: "#ffffff" }}>Fixed Amount (DH)</option>
            </select>
          </div>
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
        <button 
          onClick={addLine} 
          style={{ 
            padding: "12px 24px",
            background: "rgba(0, 212, 255, 0.1)",
            backdropFilter: "blur(10px)",
            color: "#00d4ff",
            border: "1px solid rgba(0, 212, 255, 0.2)",
            borderRadius: 12,
            fontSize: 16,
            fontWeight: 300,
            letterSpacing: 1,
            cursor: "pointer",
            marginBottom: 20,
            transition: "all 0.3s ease"
          }}
          onMouseOver={(e) => {
            e.target.style.background = "rgba(0, 212, 255, 0.2)";
          }}
          onMouseOut={(e) => {
            e.target.style.background = "rgba(0, 212, 255, 0.1)";
          }}
        >
          + Add line
        </button>

        {lines.map((line, index) => (
          <div key={index} style={{ marginBottom: 16, display: "flex", gap: 16 }}>
            <select
              value={line.article_id}
              onChange={(e) => updateLine(index, "article_id", e.target.value)}
              style={{ 
                flex: 2,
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
              <option value="" style={{ background: "#1a1a3e", color: "#ffffff" }}>Article</option>
              {articles.map(a => (
                <option key={a.id} value={a.id} style={{ background: "#1a1a3e", color: "#ffffff" }}>
                  {a.designation}
                </option>
              ))}
            </select>

            <input
              type="number"
              value={line.qte}
              onChange={(e) => updateLine(index, "qte", e.target.value)}
              style={{ 
                flex: 1,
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
            {calcMethod === "line_discount" && (
              <input
                type="number"
                value={line.discount}
                onChange={(e) => updateLine(index, "discount", e.target.value)}
                placeholder="Discount %"
                style={{ 
                  flex: 1,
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
            )}
          </div>
        ))}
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
        <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}>Total HT: {total} DH</p>
        <p style={{ fontSize: 18, fontWeight: 300, marginBottom: 12, opacity: 0.8 }}>VAT: {tva} DH</p>
        <p style={{ fontSize: 24, fontWeight: 200, letterSpacing: -1, marginBottom: 0 }}>
          Total TTC: {ttc} DH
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
          PAYMENT
        </h2>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Status</label>
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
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
            value={depositDate}
            onChange={(e) => setDepositDate(e.target.value)}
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
          <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Collection Date</label>
          <input 
            type="date" 
            value={collectionDate}
            onChange={(e) => setCollectionDate(e.target.value)}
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
            value={transferType} 
            onChange={(e) => setTransferType(e.target.value)}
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
      </div>

      <button 
        onClick={handleSave} 
        style={{ 
          padding: "16px 48px",
          background: "linear-gradient(135deg, #00d4ff, #7b2ff7)",
          color: "#ffffff",
          border: "none",
          borderRadius: 12,
          fontSize: 18,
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
        Save Invoice
      </button>
    </div>
  );
}