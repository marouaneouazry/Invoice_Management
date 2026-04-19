import { useEffect, useState } from "react";
import { getFactures, getClients } from "../services/firebaseService";
import { useAuth } from "../contexts/AuthContext";
import { LineChart, Line, Tooltip, ResponsiveContainer, CartesianGrid, XAxis, YAxis } from "recharts";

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

export default function UserDashboard() {
  const { user } = useAuth();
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

  const factureArray = Object.entries(factures);
  const nonRejectedInvoices = factureArray.filter(([_, f]) => f.statut !== "Rejected");
  const myInvoices = factureArray.length;
  const totalCollected = factureArray.reduce((sum, [_, f]) => sum + (f.statut === "Paid" ? f.total_ttc : 0), 0);
  const pendingInvoices = factureArray.filter(([_, f]) => f.statut === "Pending").length;
  const paidInvoices = factureArray.filter(([_, f]) => f.statut === "Paid").length;
  const averageAmount = nonRejectedInvoices.length > 0 ? nonRejectedInvoices.reduce((sum, [_, f]) => sum + f.total_ttc, 0) / nonRejectedInvoices.length : 0;

  const animatedTotalCollected = useCountUp(totalCollected);
  const animatedPendingInvoices = useCountUp(pendingInvoices);
  const animatedPaidInvoices = useCountUp(paidInvoices);
  const animatedAverageAmount = useCountUp(averageAmount);

  const monthlyData = {};
  nonRejectedInvoices.forEach(([_, f]) => {
    const date = new Date(f.date_creation);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { month: monthKey, amount: 0 };
    }
    monthlyData[monthKey].amount += f.total_ttc;
  });

  const chartData = Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month));

  const recentClients = Object.entries(clients).slice(0, 5);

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
      {/* Header */}
      <div style={{ marginBottom: 48 }}>
        <h1 style={{ 
          fontSize: 42, 
          fontWeight: 700, 
          letterSpacing: -1,
          marginBottom: 8,
          fontFamily: "sans-serif"
        }}>
          Welcome, {user?.email?.split("@")[0] || "User"}
        </h1>
        <p style={{ fontSize: 16, opacity: 0.6, fontWeight: 400 }}>
          Here's what's happening with your invoices today
        </p>
      </div>

      {/* KPI Metrics */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: 24,
        marginBottom: 32
      }}>
        {/* Total Revenue */}
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 28,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
          transition: "all 0.3s ease"
        }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
            <div style={{
              width: 40,
              height: 40,
              background: "rgba(0, 212, 255, 0.15)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              marginRight: 12,
              boxShadow: "0 0 20px rgba(0, 212, 255, 0.2)"
            }}>
              $
            </div>
            <span style={{ fontSize: 14, opacity: 0.7, fontWeight: 500, letterSpacing: 0.5 }}>
              TOTAL REVENUE
            </span>
          </div>
          <p style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1, marginBottom: 4, color: "#00d4ff" }}>
            {animatedTotalCollected.toFixed(0)}
          </p>
          <p style={{ fontSize: 14, opacity: 0.5, fontWeight: 400 }}>DH</p>
        </div>

        {/* Pending Invoices */}
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 28,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
          transition: "all 0.3s ease"
        }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
            <div style={{
              width: 40,
              height: 40,
              background: "rgba(255, 193, 7, 0.15)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              marginRight: 12
            }}>
              ⏱
            </div>
            <span style={{ fontSize: 14, opacity: 0.7, fontWeight: 500, letterSpacing: 0.5 }}>
              PENDING INVOICES
            </span>
          </div>
          <p style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1, marginBottom: 4 }}>
            {animatedPendingInvoices.toFixed(0)}
          </p>
          <p style={{ fontSize: 14, opacity: 0.5, fontWeight: 400 }}>invoices</p>
        </div>

        {/* Paid Invoices */}
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 28,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
          transition: "all 0.3s ease"
        }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
            <div style={{
              width: 40,
              height: 40,
              background: "rgba(76, 175, 80, 0.15)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              marginRight: 12
            }}>
              ✓
            </div>
            <span style={{ fontSize: 14, opacity: 0.7, fontWeight: 500, letterSpacing: 0.5 }}>
              PAID INVOICES
            </span>
          </div>
          <p style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1, marginBottom: 4 }}>
            {animatedPaidInvoices.toFixed(0)}
          </p>
          <p style={{ fontSize: 14, opacity: 0.5, fontWeight: 400 }}>invoices</p>
        </div>

        {/* Average Invoice */}
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 28,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
          transition: "all 0.3s ease"
        }}>
          <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
            <div style={{
              width: 40,
              height: 40,
              background: "rgba(123, 47, 247, 0.15)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              marginRight: 12
            }}>
              💵
            </div>
            <span style={{ fontSize: 14, opacity: 0.7, fontWeight: 500, letterSpacing: 0.5 }}>
              AVERAGE INVOICE
            </span>
          </div>
          <p style={{ fontSize: 36, fontWeight: 700, letterSpacing: -1, marginBottom: 4 }}>
            {animatedAverageAmount.toFixed(0)}
          </p>
          <p style={{ fontSize: 14, opacity: 0.5, fontWeight: 400 }}>DH</p>
        </div>
      </div>

      {/* Bottom Section: Trend Chart and Recent Clients */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "2fr 1fr",
        gap: 24
      }}>
        {/* Monthly Trend Chart */}
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h3 style={{ 
            fontSize: 20, 
            fontWeight: 600, 
            marginBottom: 24,
            letterSpacing: 0.5,
            opacity: 0.9
          }}>
            MONTHLY TREND
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
              <XAxis 
                dataKey="month" 
                stroke="rgba(255, 255, 255, 0.3)"
                style={{ fontSize: 12, fontWeight: 400 }}
                tick={{ fill: "rgba(255, 255, 255, 0.6)" }}
                axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
                tickLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
              />
              <YAxis 
                stroke="rgba(255, 255, 255, 0.3)"
                style={{ fontSize: 12, fontWeight: 400 }}
                tick={{ fill: "rgba(255, 255, 255, 0.6)" }}
                axisLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
                tickLine={{ stroke: "rgba(255, 255, 255, 0.1)" }}
              />
              <Tooltip 
                contentStyle={{ 
                  background: "rgba(20, 20, 25, 0.95)", 
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: 8,
                  color: "#fff",
                  fontSize: 13,
                  boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)"
                }}
                labelStyle={{ color: "rgba(255, 255, 255, 0.7)" }}
              />
              <Line 
                type="monotone" 
                dataKey="amount" 
                stroke="#7b2ff7" 
                strokeWidth={3}
                dot={{ r: 6, fill: "#7b2ff7", stroke: "#fff", strokeWidth: 2 }}
                activeDot={{ r: 9, fill: "#00d4ff", stroke: "#fff", strokeWidth: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Clients */}
        <div style={{
          background: "rgba(20, 20, 25, 0.6)",
          backdropFilter: "blur(20px)",
          borderRadius: 16,
          padding: 32,
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
        }}>
          <h3 style={{ 
            fontSize: 20, 
            fontWeight: 600, 
            marginBottom: 24,
            letterSpacing: 0.5,
            opacity: 0.9
          }}>
            RECENT CLIENTS
          </h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {recentClients.map(([id, client]) => (
              <li key={id} style={{ 
                display: "flex",
                alignItems: "center",
                padding: "12px 0",
                borderBottom: "1px solid rgba(255, 255, 255, 0.05)"
              }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #00d4ff, #7b2ff7)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 16,
                  fontWeight: 600,
                  marginRight: 16,
                  boxShadow: "0 0 20px rgba(0, 212, 255, 0.3)"
                }}>
                  {client.nom?.charAt(0).toUpperCase() || "C"}
                </div>
                <div>
                  <p style={{ 
                    fontSize: 15, 
                    fontWeight: 500, 
                    marginBottom: 2,
                    color: "#ffffff"
                  }}>
                    {client.nom || "Unknown Client"}
                  </p>
                  <p style={{ 
                    fontSize: 13, 
                    fontWeight: 400, 
                    opacity: 0.5,
                    margin: 0
                  }}>
                    {client.email || ""}
                  </p>
                </div>
              </li>
            ))}
            {recentClients.length === 0 && (
              <p style={{ fontSize: 14, opacity: 0.5, textAlign: "center", padding: 20 }}>
                No clients yet
              </p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
