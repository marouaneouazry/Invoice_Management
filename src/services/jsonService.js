import axios from "axios";

const API_URL = "http://localhost:3001";

// ARTICLES
export const getArticles = async () => {
  const res = await axios.get(`${API_URL}/articles`);
  return res.data;
};

// CATEGORIES
export const getCategories = async () => {
  const res = await axios.get(`${API_URL}/categories`);
  return res.data;
};

// FACTURES
export const getFacturesFromJson = async () => {
  const res = await axios.get(`${API_URL}/factures`);
  return res.data;
};

// ARTICLES
export const addArticle = async (article) => {
  const res = await axios.post(`${API_URL}/articles`, article);
  return res.data;
};

export const deleteArticle = async (id) => {
  await axios.delete(`${API_URL}/articles/${id}`);
};