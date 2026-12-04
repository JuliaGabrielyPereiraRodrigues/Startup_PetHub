import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.status(401).json({ mensagem: "Token não fornecido" });

  jwt.verify(token, process.env.JWT_SECRET, (err, usuario) => {
    if (err) return res.status(401).json({ mensagem: "Token inválido" });
    req.user = usuario;
    next();
  });
}

export function requireRole(...tiposPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ mensagem: "Não autenticado" });
    }
    if (!tiposPermitidos.includes(req.user.tipo)) {
      return res.status(403).json({ mensagem: "Acesso negado para este perfil" });
    }
    next();
  };
}
