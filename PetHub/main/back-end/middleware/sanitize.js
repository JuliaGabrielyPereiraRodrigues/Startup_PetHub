// Sanitização defensiva contra injeção de operadores do MongoDB
// (chaves iniciadas por "$" ou contendo "."). Não altera valores válidos.
const limpar = (obj) => {
  if (!obj || typeof obj !== "object") return obj;

  for (const chave of Object.keys(obj)) {
    if (chave.startsWith("$") || chave.includes(".")) {
      delete obj[chave];
      continue;
    }
    const valor = obj[chave];
    if (valor && typeof valor === "object") {
      limpar(valor);
    }
  }

  return obj;
};

export function sanitizar(req, res, next) {
  if (req.body && typeof req.body === "object") limpar(req.body);
  if (req.params && typeof req.params === "object") limpar(req.params);
  if (req.query && typeof req.query === "object") limpar(req.query);
  next();
}

// Escapa caracteres especiais antes de montar RegExp a partir de entrada do usuário.
export function escaparRegex(texto = "") {
  return String(texto).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export default sanitizar;
