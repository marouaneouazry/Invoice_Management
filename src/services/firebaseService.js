import { initializeApp } from "firebase/app";
import { getDatabase, ref, push, set, get, child, remove, update } from "firebase/database";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.REACT_APP_FIREBASE_DATABASE_URL,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);

// 🔹 AUTHENTICATION
export const registerUser = async (email, password, name = "") => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  // Store user name and email in database
  if (name) {
    await set(ref(db, `users/${userCredential.user.uid}/name`), name);
  }
  await set(ref(db, `users/${userCredential.user.uid}/email`), email);
  return userCredential.user;
};

export const loginUser = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

export const logoutUser = async () => {
  await signOut(auth);
};

export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

// 🔹 USER ROLE MANAGEMENT
export const setUserRole = async (userId, role) => {
  await set(ref(db, `users/${userId}/role`), role);
};

export const getUserRole = async (userId) => {
  const snapshot = await get(child(ref(db), `users/${userId}/role`));
  if (snapshot.exists()) {
    return snapshot.val();
  }
  return null;
};

export const getAllUsers = async () => {
  const snapshot = await get(child(ref(db), "users"));
  if (snapshot.exists()) {
    return snapshot.val();
  }
  return {};
};

export const deleteUserRole = async (userId) => {
  await remove(ref(db, `users/${userId}`));
};

export const updateUserName = async (userId, name) => {
  await set(ref(db, `users/${userId}/name`), name);
};

export const updateUserEmail = async (userId, email) => {
  await set(ref(db, `users/${userId}/email`), email);
};

// 🔹 Ajouter client
export const addClient = async (client) => {
  const newRef = push(ref(db, "clients"));
  await set(newRef, client);
};

// 🔹 Récupérer clients
export const getClients = async () => {
  const snapshot = await get(child(ref(db), "clients"));
  if (snapshot.exists()) {
    return snapshot.val();
  } else {
    return {};
  }
};

export const deleteClient = async (id) => {
  await remove(ref(db, "clients/" + id));
};

// 🔹 Récupérer articles
export const getArticles = async () => {
  const snapshot = await get(child(ref(db), "articles"));
  if (snapshot.exists()) {
    return snapshot.val();
  } else {
    return {};
  }
};

// 🔹 Récupérer catégories
export const getCategories = async () => {
  const snapshot = await get(child(ref(db), "categories"));
  if (snapshot.exists()) {
    return snapshot.val();
  } else {
    return {};
  }
};

// 🔹 Ajouter article
export const addArticle = async (article) => {
  const newRef = push(ref(db, "articles"));
  await set(newRef, article);
};

// 🔹 Supprimer article
export const deleteArticle = async (id) => {
  await remove(ref(db, `articles/${id}`));
};

// 🔹 Mettre à jour article
export const updateArticle = async (id, article) => {
  await update(ref(db, `articles/${id}`), article);
};

// 🔹 Ajouter catégorie
export const addCategory = async (category) => {
  const newRef = push(ref(db, "categories"));
  await set(newRef, category);
};

// 🔹 Supprimer catégorie
export const deleteCategory = async (id) => {
  await remove(ref(db, `categories/${id}`));
};

// 🔹 Mettre à jour catégorie
export const updateCategory = async (id, category) => {
  await update(ref(db, `categories/${id}`), category);
};

// 🔹 mettre à jour client
export const updateClient = async (id, client) => {
  await set(ref(db, `clients/${id}`), client);
};

// 🔹 récupérer un client par ID
export const getClientById = async (id) => {
  const snapshot = await get(child(ref(db), `clients/${id}`));
  if (snapshot.exists()) {
    return snapshot.val();
  } else {
    return null;
  }
};

// 🔹 ajouter facture
export const addFacture = async (facture) => {
  const newRef = push(ref(db, "factures"));
  await set(newRef, facture);
};

// 🔹 récupérer factures
export const getFactures = async () => {
  const snapshot = await get(child(ref(db), "factures"));
  if (snapshot.exists()) {
    return snapshot.val();
  } else {
    return {};
  }
};

// 🔹 récupérer une facture par ID
export const getFactureById = async (id) => {
  const snapshot = await get(child(ref(db), `factures/${id}`));
  if (snapshot.exists()) {
    return snapshot.val();
  } else {
    return null;
  }
};

// 🔹 mettre à jour facture
export const updateFacture = async (id, facture) => {
  await set(ref(db, `factures/${id}`), facture);
};

// 🔹 supprimer facture
export const deleteFacture = async (id) => {
  await remove(ref(db, `factures/${id}`));
};