import { useEffect, useState } from "react";
import { getAllUsers, setUserRole, deleteUserRole, registerUser, updateUserName, updateUserEmail } from "../services/firebaseService";

export default function AdminUsers() {
  const [users, setUsers] = useState({});
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [newUserRole, setNewUserRole] = useState("user");
  const [editingUserId, setEditingUserId] = useState(null);
  const [editingUserName, setEditingUserName] = useState("");
  const [editingUserEmail, setEditingUserEmail] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const u = await getAllUsers();
    setUsers(u || {});
  };

  const handleAddUser = async () => {
    if (!newUserEmail || !newUserPassword || !newUserName) {
      alert("Please fill in all fields");
      return;
    }
    try {
      const userCredential = await registerUser(newUserEmail, newUserPassword, newUserName);
      await setUserRole(userCredential.uid, newUserRole);
      alert("User created successfully!");
      setNewUserEmail("");
      setNewUserPassword("");
      setNewUserName("");
      setNewUserRole("user");
      loadUsers();
    } catch (error) {
      alert("Error creating user: " + error.message);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      await setUserRole(userId, newRole);
      alert("User role updated!");
      loadUsers();
    } catch (error) {
      alert("Error updating role: " + error.message);
    }
  };

  const handleEditName = (userId, currentName, currentEmail) => {
    setEditingUserId(userId);
    setEditingUserName(currentName);
    setEditingUserEmail(currentEmail);
  };

  const handleSaveName = async () => {
    try {
      await updateUserName(editingUserId, editingUserName);
      await updateUserEmail(editingUserId, editingUserEmail);
      alert("User updated!");
      setEditingUserId(null);
      setEditingUserName("");
      setEditingUserEmail("");
      loadUsers();
    } catch (error) {
      alert("Error updating user: " + error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingUserId(null);
    setEditingUserName("");
    setEditingUserEmail("");
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUserRole(userId);
        alert("User deleted!");
        loadUsers();
      } catch (error) {
        alert("Error deleting user: " + error.message);
      }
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
        USERS MANAGEMENT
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
          ADD NEW USER
        </h2>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
          <input
            type="text"
            placeholder="Name"
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
            style={{ 
              flex: 1,
              minWidth: "200px",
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
          <input
            type="email"
            placeholder="Email"
            value={newUserEmail}
            onChange={(e) => setNewUserEmail(e.target.value)}
            style={{ 
              flex: 1,
              minWidth: "200px",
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
          <input
            type="password"
            placeholder="Password"
            value={newUserPassword}
            onChange={(e) => setNewUserPassword(e.target.value)}
            style={{ 
              flex: 1,
              minWidth: "200px",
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
          <select
            value={newUserRole}
            onChange={(e) => setNewUserRole(e.target.value)}
            style={{ 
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
            <option value="user" style={{ background: "#1a1a3e", color: "#ffffff" }}>User</option>
            <option value="admin" style={{ background: "#1a1a3e", color: "#ffffff" }}>Admin</option>
          </select>
          <button
            onClick={handleAddUser}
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
            Add User
          </button>
        </div>
      </div>

      <div style={{ 
        background: "rgba(20, 20, 25, 0.6)",
        backdropFilter: "blur(20px)",
        borderRadius: 16,
        padding: 40,
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3), 0 2px 8px rgba(0, 0, 0, 0.2)"
      }}>
        <h2 style={{ 
          fontSize: 24, 
          fontWeight: 300, 
          marginBottom: 30,
          opacity: 0.8
        }}>
          ALL USERS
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
                NAME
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
                EMAIL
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
                ROLE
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
            {Object.entries(users).map(([userId, userData]) => (
              <tr key={userId} style={{ borderBottom: "1px solid rgba(255, 255, 255, 0.05)" }}>
                <td style={{ padding: 20 }}>
                  {editingUserId === userId ? (
                    <input
                      type="text"
                      value={editingUserName}
                      onChange={(e) => setEditingUserName(e.target.value)}
                      style={{ 
                        padding: "8px 12px",
                        background: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid rgba(0, 212, 255, 0.5)",
                        borderRadius: 6,
                        color: "#ffffff",
                        fontSize: 14,
                        fontWeight: 300,
                        outline: "none",
                        width: "150px"
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 16, fontWeight: 300 }}>
                      {userData.name || "Unknown"}
                    </span>
                  )}
                </td>
                <td style={{ padding: 20 }}>
                  {editingUserId === userId ? (
                    <input
                      type="email"
                      value={editingUserEmail}
                      onChange={(e) => setEditingUserEmail(e.target.value)}
                      style={{ 
                        padding: "8px 12px",
                        background: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid rgba(0, 212, 255, 0.5)",
                        borderRadius: 6,
                        color: "#ffffff",
                        fontSize: 14,
                        fontWeight: 300,
                        outline: "none",
                        width: "200px"
                      }}
                    />
                  ) : (
                    <span style={{ fontSize: 14, fontWeight: 300, opacity: 0.8 }}>
                      {userData.email || "No email"}
                    </span>
                  )}
                </td>
                <td style={{ padding: 20 }}>
                  <select
                    value={userData.role || "user"}
                    onChange={(e) => handleUpdateRole(userId, e.target.value)}
                    style={{ 
                      padding: "8px 16px",
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: 8,
                      color: "#ffffff",
                      fontSize: 14,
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
                    <option value="user" style={{ background: "#1a1a3e", color: "#ffffff" }}>User</option>
                    <option value="admin" style={{ background: "#1a1a3e", color: "#ffffff" }}>Admin</option>
                  </select>
                </td>
                <td style={{ padding: 20 }}>
                  <div style={{ display: "flex", gap: 8 }}>
                    {editingUserId === userId ? (
                      <>
                        <button
                          onClick={handleSaveName}
                          style={{ 
                            padding: "6px 12px",
                            background: "rgba(40, 167, 69, 0.2)",
                            color: "#28a745",
                            border: "1px solid rgba(40, 167, 69, 0.3)",
                            borderRadius: 6,
                            fontSize: 12,
                            cursor: "pointer"
                          }}
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          style={{ 
                            padding: "6px 12px",
                            background: "rgba(255, 255, 255, 0.05)",
                            color: "rgba(255, 255, 255, 0.7)",
                            border: "1px solid rgba(255, 255, 255, 0.1)",
                            borderRadius: 6,
                            fontSize: 12,
                            cursor: "pointer"
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditName(userId, userData.name || "", userData.email || "")}
                          style={{ 
                            padding: "8px 16px",
                            background: "rgba(0, 212, 255, 0.1)",
                            color: "#00d4ff",
                            border: "1px solid rgba(0, 212, 255, 0.2)",
                            borderRadius: 8,
                            fontSize: 14,
                            fontWeight: 300,
                            cursor: "pointer",
                            transition: "all 0.3s ease"
                          }}
                          onMouseOver={(e) => {
                            e.target.style.background = "rgba(0, 212, 255, 0.2)";
                            e.target.style.borderColor = "rgba(0, 212, 255, 0.3)";
                          }}
                          onMouseOut={(e) => {
                            e.target.style.background = "rgba(0, 212, 255, 0.1)";
                            e.target.style.borderColor = "rgba(0, 212, 255, 0.2)";
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(userId)}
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
                            e.target.style.borderColor = "rgba(220, 53, 69, 0.3)";
                          }}
                          onMouseOut={(e) => {
                            e.target.style.background = "rgba(220, 53, 69, 0.1)";
                            e.target.style.borderColor = "rgba(220, 53, 69, 0.2)";
                          }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
