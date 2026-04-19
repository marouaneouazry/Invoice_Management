import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getClientById, updateClient } from "../services/firebaseService";
import { useFormik } from "formik";
import * as Yup from "yup";

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadClient = async () => {
      const data = await getClientById(id);
      setClient(data);
      setLoading(false);
    };
    loadClient();
  }, [id]);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      nom: client?.nom || "",
      email: client?.email || "",
      tel: client?.tel || "",
      adresse: client?.adresse || ""
    },
    validationSchema: Yup.object({
      nom: Yup.string().required("Name required"),
      email: Yup.string().email("Invalid email").required("Email required"),
      tel: Yup.string().required("Phone required"),
      adresse: Yup.string().required("Address required")
    }),
    onSubmit: async (values) => {
      await updateClient(id, values);
      navigate("/clients");
    }
  });

  if (loading) {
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
        padding: "120px 80px 60px",
        color: "#ffffff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        Loading...
      </div>
    );
  }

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
      padding: "120px 80px 60px",
      color: "#ffffff"
    }}>
      <h1 style={{ 
        fontSize: 48, 
        fontWeight: 200, 
        letterSpacing: -2,
        marginBottom: 60
      }}>
        EDIT CLIENT
      </h1>

      <div style={{ 
        background: "rgba(20, 20, 25, 0.6)",
        backdropFilter: "blur(20px)",
        borderRadius: 16,
        padding: 40,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)",
        maxWidth: "600px"
      }}>
        <form onSubmit={formik.handleSubmit}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Name</label>
            <input
              name="nom"
              onChange={formik.handleChange}
              value={formik.values.nom}
              style={{ 
                display: "block", 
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
                marginBottom: 8,
                transition: "all 0.3s ease",
                boxSizing: "border-box"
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
            {formik.errors.nom && <p style={{ color: "#ff6b6b", fontSize: 14, fontWeight: 300 }}>{formik.errors.nom}</p>}
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Email</label>
            <input
              name="email"
              onChange={formik.handleChange}
              value={formik.values.email}
              style={{ 
                display: "block", 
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
                marginBottom: 8,
                transition: "all 0.3s ease",
                boxSizing: "border-box"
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
            {formik.errors.email && <p style={{ color: "#ff6b6b", fontSize: 14, fontWeight: 300 }}>{formik.errors.email}</p>}
          </div>

          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Phone</label>
            <input
              name="tel"
              onChange={formik.handleChange}
              value={formik.values.tel}
              style={{ 
                display: "block", 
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
                marginBottom: 8,
                transition: "all 0.3s ease",
                boxSizing: "border-box"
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
            {formik.errors.tel && <p style={{ color: "#ff6b6b", fontSize: 14, fontWeight: 300 }}>{formik.errors.tel}</p>}
          </div>

          <div style={{ marginBottom: 30 }}>
            <label style={{ fontSize: 14, fontWeight: 300, letterSpacing: 1, opacity: 0.6, display: "block", marginBottom: 8 }}>Address</label>
            <input
              name="adresse"
              onChange={formik.handleChange}
              value={formik.values.adresse}
              style={{ 
                display: "block", 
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
                marginBottom: 8,
                transition: "all 0.3s ease",
                boxSizing: "border-box"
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
            {formik.errors.adresse && <p style={{ color: "#ff6b6b", fontSize: 14, fontWeight: 300 }}>{formik.errors.adresse}</p>}
          </div>

          <div style={{ display: "flex", gap: 16 }}>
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
              Save Changes
            </button>
            <button 
              type="button"
              onClick={() => navigate("/clients")}
              style={{ 
                padding: "16px 32px",
                background: "rgba(255, 255, 255, 0.1)",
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
        </form>
      </div>
    </div>
  );
}
