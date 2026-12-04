import mongoose from "mongoose";

// Valida parâmetros de rota antes de chegar ao Mongoose, evitando 500 por CastError.
export function validarObjectId(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ erro: "Identificador inválido" });
  }
  next();
}

export default validarObjectId;
