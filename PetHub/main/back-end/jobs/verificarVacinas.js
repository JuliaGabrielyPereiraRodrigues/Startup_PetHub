import cron from "node-cron";
import Pet from "../domain/pets/model.js";
import { criarNotificacao } from "../domain/notificacoes/routes.js";

// Rodar todo dia às 8h da manhã
export function iniciarVerificacaoVacinas() {
  cron.schedule("0 8 * * *", async () => {
    console.log("🩺 Verificando vacinas próximas do vencimento...");
    
    try {
      const hoje = new Date();
      const seteDiasDepois = new Date();
      seteDiasDepois.setDate(hoje.getDate() + 7);

      // Buscar todos os pets com vacinas
      const pets = await Pet.find({ "vacinas.0": { $exists: true } });

      for (const pet of pets) {
        for (const vacina of pet.vacinas) {
          // Se tem próxima dose e não enviou alerta ainda
          if (vacina.proximaDose && !vacina.alertaEnviado) {
            const proximaDose = new Date(vacina.proximaDose);

            // Se a próxima dose está entre hoje e 7 dias
            if (proximaDose >= hoje && proximaDose <= seteDiasDepois) {
              // Criar notificação
              await criarNotificacao({
                usuario: pet.dono,
                tipo: "vacina_proxima",
                titulo: "Vacina Próxima!",
                mensagem: `A vacina "${vacina.nome}" do seu pet ${pet.nome} vence em breve (${proximaDose.toLocaleDateString()}). Deseja agendar?`,
                link: "/meus-pets",
                dados: {
                  petId: pet._id,
                  vacinaId: vacina._id,
                  proximaDose: vacina.proximaDose,
                },
              });

              // Marcar alerta como enviado
              vacina.alertaEnviado = true;
              await pet.save();

              console.log(`✅ Alerta enviado: ${vacina.nome} - ${pet.nome}`);
            }
          }
        }
      }

      console.log("✅ Verificação de vacinas concluída");
    } catch (error) {
      console.error("❌ Erro ao verificar vacinas:", error);
    }
  });

  console.log("📅 Sistema de alertas de vacina iniciado (executa diariamente às 8h)");
}
