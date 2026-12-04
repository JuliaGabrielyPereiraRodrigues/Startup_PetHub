// URL base da API, configurável por ambiente (front-end/.env).
// Centraliza o endereço do back-end para não repetir localhost em cada página.
const base = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const API_URL = base.replace(/\/+$/, "");

export default API_URL;
