import { createContext, useContext, useState, useEffect } from "react";
import { onAuthStateChange, logoutUser, getUserRole } from "../services/firebaseService";
import { get, child, ref } from "firebase/database";
import { getDatabase } from "firebase/database";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [userName, setUserName] = useState(null);
  const [loading, setLoading] = useState(true);
  const db = getDatabase();

  useEffect(() => {
    const unsubscribe = onAuthStateChange(async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userRole = await getUserRole(currentUser.uid);
        setRole(userRole || "user");
        
        // Fetch user name from database
        const nameSnapshot = await get(child(ref(db), `users/${currentUser.uid}/name`));
        if (nameSnapshot.exists()) {
          setUserName(nameSnapshot.val());
        } else {
          setUserName(currentUser.email?.split('@')[0] || "User");
        }
      } else {
        setRole(null);
        setUserName(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const logout = async () => {
    await logoutUser();
    setUser(null);
    setRole(null);
    setUserName(null);
  };

  const value = {
    user,
    role,
    userName,
    loading,
    logout,
    isAdmin: role === "admin",
    isUser: role === "user" || role === null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
