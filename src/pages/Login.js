import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser, setUserRole } from "../services/firebaseService";
import { useFormik } from "formik";
import * as Yup from "yup";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      name: isRegister ? Yup.string().required("Name required") : Yup.string(),
      email: Yup.string().email("Invalid email").required("Email required"),
      password: Yup.string().min(6, "6 characters minimum").required("Password required"),
    }),
    onSubmit: async (values) => {
      try {
        if (isRegister) {
          const user = await registerUser(values.email, values.password, values.name);
          await setUserRole(user.uid, "user");
          alert("Account created successfully!");
          // Auto-login after registration
          await loginUser(values.email, values.password);
          navigate("/");
        } else {
          await loginUser(values.email, values.password);
          navigate("/");
        }
      } catch (error) {
        alert("Error: " + error.message);
      }
    },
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
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px"
    }}>
      <div style={{ 
        maxWidth: 400, 
        width: "100%",
        background: "rgba(20, 20, 25, 0.6)",
        backdropFilter: "blur(20px)",
        borderRadius: 16,
        padding: 60,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
      }}>
        <h2 style={{ 
          fontSize: 32, 
          fontWeight: 200, 
          letterSpacing: -1,
          marginBottom: 40,
          color: "#ffffff",
          textAlign: "center"
        }}>
          {isRegister ? "SIGN UP" : "LOGIN"}
        </h2>
        <form onSubmit={formik.handleSubmit}>
          {isRegister && (
            <div style={{ marginBottom: 24 }}>
              <input
                name="name"
                type="text"
                placeholder="Name"
                onChange={formik.handleChange}
                value={formik.values.name}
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
              {formik.errors.name && <p style={{ color: "#ff6b6b", fontSize: 14, marginTop: 8, fontWeight: 300 }}>{formik.errors.name}</p>}
            </div>
          )}

          <div style={{ marginBottom: 24 }}>
            <input
              name="email"
              type="email"
              placeholder="Email"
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
            {formik.errors.email && <p style={{ color: "#ff6b6b", fontSize: 14, marginTop: 8, fontWeight: 300 }}>{formik.errors.email}</p>}
          </div>

          <div style={{ marginBottom: 32 }}>
            <input
              name="password"
              type="password"
              placeholder="Password"
              onChange={formik.handleChange}
              value={formik.values.password}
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
            {formik.errors.password && <p style={{ color: "#ff6b6b", fontSize: 14, marginTop: 8, fontWeight: 300 }}>{formik.errors.password}</p>}
          </div>

          <button 
            type="submit" 
            style={{ 
              padding: "16px 32px",
              width: "100%",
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
            {isRegister ? "Sign Up" : "Login"}
          </button>
        </form>

        <button
          onClick={() => setIsRegister(!isRegister)}
          style={{ 
            marginTop: 24, 
            padding: "12px 24px", 
            width: "100%", 
            background: "rgba(255, 255, 255, 0.05)",
            backdropFilter: "blur(10px)",
            color: "#ffffff",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: 12,
            fontSize: 14,
            fontWeight: 300,
            letterSpacing: 0.5,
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
          {isRegister ? "Already have an account? Login" : "No account? Sign Up"}
        </button>
      </div>
    </div>
  );
}
