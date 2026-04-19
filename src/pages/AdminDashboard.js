import { useEffect, useState } from "react";
import { getFactures, getClients, getArticles, getCategories } from "../services/firebaseService";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, CartesianGrid } from "recharts";

function useCountUp(endValue, duration = 1500) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime;
    const startValue = 0;
    const end = parseFloat(endValue) || 0;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(startValue + (end - startValue) * easeOutQuart);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [endValue, duration]);

  return count;
}

export default function AdminDashboard() {
  const [factures, setFactures] = useState({});
  const [clients, setClients] = useState({});
  const [articles, setArticles] = useState({});
  const [categories, setCategories] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const f = await getFactures();
    const c = await getClients();
    const a = await getArticles();
    const cat = await getCategories();
    
    setFactures(f || {});
    setClients(c || {});
    setArticles(a || {});
    setCategories(cat || {});
  };

  const factureArray = Object.entries(factures);
  const nonRejectedInvoices = factureArray.filter(([_, f]) => f.statut !== "Rejected");
  const totalInvoices = factureArray.length;
  const totalCollected = factureArray.reduce((sum, [_, f]) => sum + (f.statut === "Paid" ? f.total_ttc : 0), 0);
  const pendingInvoices = factureArray.filter(([_, f]) => f.statut === "Pending").length;
  const rejectedInvoices = factureArray.filter(([_, f]) => f.statut === "Rejected").length;
  const averageAmount = nonRejectedInvoices.length > 0 ? nonRejectedInvoices.reduce((sum, [_, f]) => sum + f.total_ttc, 0) / nonRejectedInvoices.length : 0;
  const totalClients = Object.keys(clients).length;

  // Monthly revenue data
  const monthlyData = {};
  nonRejectedInvoices.forEach(([_, f]) => {
    const date = new Date(f.date_creation);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { month: monthKey, amount: 0 };
    }
    monthlyData[monthKey].amount += f.total_ttc;
  });
  const monthlyChartData = Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));

  // Status distribution
  const statusData = [
    { name: "Pending", value: pendingInvoices, color: "#ffc107" },
    { name: "Paid", value: factureArray.filter(([_, f]) => f.statut === "Paid").length, color: "#28a745" },
    { name: "Rejected", value: rejectedInvoices, color: "#dc3545" }
  ];

  // Revenue by category
  const categoryRevenue = {};
  nonRejectedInvoices.forEach(([_, f]) => {
    if (f.articles && Array.isArray(f.articles)) {
      f.articles.forEach(article => {
        const articleData = articles[article.article_id] || articles[String(article.article_id)];
        if (articleData && articleData.categorie_id) {
          const categoryData = categories[articleData.categorie_id] || categories[String(articleData.categorie_id)];
          const categoryName = categoryData && categoryData.nom ? categoryData.nom : "Uncategorized";
          if (!categoryRevenue[categoryName]) {
            categoryRevenue[categoryName] = 0;
          }
          categoryRevenue[categoryName] += article.qte * (articleData.prix_unitaire || 0);
        }
      });
    }
  });
  const categoryChartData = Object.entries(categoryRevenue).map(([name, value]) => ({ name, value }));

  // Top clients
  const clientRevenue = {};
  factureArray.forEach(([_, f]) => {
    if (f.client_id && f.statut === "Paid") {
      const client = clients[f.client_id];
      const clientName = client && client.nom ? client.nom : "Unknown";
      if (!clientRevenue[clientName]) {
        clientRevenue[clientName] = 0;
      }
      clientRevenue[clientName] += f.total_ttc || 0;
    }
  });
  const topClients = Object.entries(clientRevenue)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  // Article statistics
  const articleSales = {};
  nonRejectedInvoices.forEach(([_, f]) => {
    if (f.articles && Array.isArray(f.articles)) {
      f.articles.forEach(article => {
        // Try both string and numeric ID
        const articleData = articles[article.article_id] || articles[String(article.article_id)];
        const articleName = articleData && articleData.designation ? articleData.designation : "Unknown";
        if (!articleSales[articleName]) {
          articleSales[articleName] = 0;
        }
        articleSales[articleName] += article.qte || 0;
      });
    }
  });
  const topArticles = Object.entries(articleSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  const totalItemsSold = Object.values(articleSales).reduce((sum, val) => sum + val, 0);

  // Payment tracking
  const paidCount = factureArray.filter(([_, f]) => f.statut === "Paid").length;
  const unpaidCount = totalInvoices - paidCount;
  const paidPercentage = totalInvoices > 0 ? (paidCount / totalInvoices * 100).toFixed(1) : 0;

  const COLORS = ["#00d4ff", "#7b2ff7", "#28a745", "#ffc107", "#dc3545"];

  const animatedTotalInvoices = useCountUp(totalInvoices);
  const animatedTotalCollected = useCountUp(totalCollected);
  const animatedPendingInvoices = useCountUp(pendingInvoices);
  const animatedRejectedInvoices = useCountUp(rejectedInvoices);
  const animatedAverageAmount = useCountUp(averageAmount);
  const animatedTotalClients = useCountUp(totalClients);
  const animatedTotalItemsSold = useCountUp(totalItemsSold);
  const animatedPaidCount = useCountUp(paidCount);
  const animatedUnpaidCount = useCountUp(unpaidCount);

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
        STATISTICS
      </h1>

      {/* Global KPIs */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 24,
        marginBottom: 40
      }}>
        {[
          { label: "TOTAL INVOICES", value: animatedTotalInvoices.toFixed(0) },
          { label: "TOTAL REVENUE", value: animatedTotalCollected.toFixed(0) },
          { label: "PENDING", value: animatedPendingInvoices.toFixed(0), color: "#ffc107" },
          { label: "REJECTED", value: animatedRejectedInvoices.toFixed(0), color: "#dc3545" },
          { label: "AVG/INVOICE", value: animatedAverageAmount.toFixed(0) },
          { label: "TOTAL CLIENTS", value: animatedTotalClients.toFixed(0) }
        ].map((kpi, idx) => (
          <div key={idx} style={{
            background: "rgba(20, 20, 25, 0.6)",
            backdropFilter: "blur(20px)",
            borderRadius: 16,
            padding: 24,
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
          }}>
            <p style={{ 
              fontSize: 36, 
              fontWeight: 100, 
              letterSpacing: -1,
              marginBottom: 4,
              color: kpi.color || "#ffffff"
            }}>
              {kpi.value}
            </p>
            <p style={{ fontSize: 12, opacity: 0.5, fontWeight: 300, letterSpacing: 1 }}>
              {kpi.label}
            </p>
          </div>
        ))}
      </div>

      {/* Revenue Analytics */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
        gap: 24,
        marginBottom: 40
      }}>
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h2 style={{ 
            fontSize: 20, 
            fontWeight: 300, 
            marginBottom: 24,
            opacity: 0.8
          }}>
            Monthly Revenue
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyChartData}>
              <XAxis 
                dataKey="month" 
                stroke="rgba(255, 255, 255, 0.3)"
                tick={{ fill: "rgba(255, 255, 255, 0.5)", fontSize: 11 }}
              />
              <YAxis 
                stroke="rgba(255, 255, 255, 0.3)"
                tick={{ fill: "rgba(255, 255, 255, 0.5)", fontSize: 11 }}
              />
              <Tooltip 
                contentStyle={{ 
                  background: "rgba(15, 15, 35, 0.9)", 
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: 8,
                  color: "#fff"
                }}
              />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#00d4ff" 
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, fill: "#00d4ff", stroke: "#fff", strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h2 style={{ 
            fontSize: 20, 
            fontWeight: 300, 
            marginBottom: 24,
            opacity: 0.8
          }}>
            Revenue by Category
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
              <XAxis 
                dataKey="name" 
                stroke="rgba(255, 255, 255, 0.3)"
                tick={{ fill: "rgba(255, 255, 255, 0.5)", fontSize: 11 }}
              />
              <YAxis 
                stroke="rgba(255, 255, 255, 0.3)"
                tick={{ fill: "rgba(255, 255, 255, 0.5)", fontSize: 11 }}
              />
              <Tooltip 
                contentStyle={{ 
                  background: "rgba(15, 15, 35, 0.9)", 
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: 8,
                  color: "#fff"
                }}
              />
              <Bar dataKey="value" fill="#7b2ff7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Articles & Clients Statistics */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
        gap: 24,
        marginBottom: 40
      }}>
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h2 style={{ 
            fontSize: 20, 
            fontWeight: 300, 
            marginBottom: 24,
            opacity: 0.8
          }}>
            Top Selling Products
          </h2>
          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 14, opacity: 0.6, marginBottom: 8 }}>Total Items Sold: {animatedTotalItemsSold.toFixed(0)}</p>
          </div>
          {topArticles.length > 0 ? (
            topArticles.map((item, idx) => (
              <div key={idx} style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
              }}>
                <span style={{ fontSize: 14 }}>{item.name}</span>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{item.value} sold</span>
              </div>
            ))
          ) : (
            <p style={{ fontSize: 14, opacity: 0.5 }}>No data available</p>
          )}
        </div>

        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h2 style={{ 
            fontSize: 20, 
            fontWeight: 300, 
            marginBottom: 24,
            opacity: 0.8
          }}>
            Top Clients
          </h2>
          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: 14, opacity: 0.6, marginBottom: 8 }}>New Clients: {totalClients}</p>
          </div>
          {topClients.length > 0 ? (
            topClients.map((client, idx) => (
              <div key={idx} style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
              }}>
                <span style={{ fontSize: 14 }}>{client.name}</span>
                <span style={{ fontSize: 14, fontWeight: 500 }}>{client.value.toFixed(0)} DH</span>
              </div>
            ))
          ) : (
            <p style={{ fontSize: 14, opacity: 0.5 }}>No data available</p>
          )}
        </div>
      </div>

      {/* Payment Tracking & Status Distribution */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
        gap: 24
      }}>
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h2 style={{ 
            fontSize: 20, 
            fontWeight: 300, 
            marginBottom: 24,
            opacity: 0.8
          }}>
            Payment Tracking
          </h2>
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 14, opacity: 0.7 }}>Paid</span>
              <span style={{ fontSize: 14, fontWeight: 500, color: "#28a745" }}>{animatedPaidCount.toFixed(0)} ({paidPercentage}%)</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 14, opacity: 0.7 }}>Unpaid</span>
              <span style={{ fontSize: 14, fontWeight: 500, color: "#ffc107" }}>{animatedUnpaidCount.toFixed(0)}</span>
            </div>
            <div style={{
              height: 8,
              background: "rgba(255, 255, 255, 0.1)",
              borderRadius: 4,
              overflow: "hidden",
              marginTop: 16
            }}>
              <div style={{
                height: "100%",
                width: `${paidPercentage}%`,
                background: "linear-gradient(90deg, #28a745, #00d4ff)",
                borderRadius: 4,
                transition: "width 0.3s ease"
              }} />
            </div>
          </div>
          <p style={{ fontSize: 13, opacity: 0.5 }}>
            Average payment time: Calculating...
          </p>
        </div>

        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h2 style={{ 
            fontSize: 20, 
            fontWeight: 300, 
            marginBottom: 24,
            opacity: 0.8
          }}>
            Status Distribution
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  background: "rgba(15, 15, 35, 0.9)", 
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: 8,
                  color: "#fff"
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
