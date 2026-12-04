import "dotenv/config";
import app from "./app.js";
import connectDb from "./config/db.js";
import { iniciarVerificacaoVacinas } from "./jobs/verificarVacinas.js";

const { PORT = 3000 } = process.env;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET não definido. Configure o arquivo .env antes de iniciar.");
  process.exit(1);
}

if (!process.env.MONGO_URL) {
  console.error("MONGO_URL não definido. Configure o arquivo .env antes de iniciar.");
  process.exit(1);
}

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

connectDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      iniciarVerificacaoVacinas();
    });
  })
  .catch(() => {
    // Sem banco de dados o servidor não deve subir.
    process.exit(1);
  });
