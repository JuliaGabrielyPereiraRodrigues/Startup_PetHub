// Rate limit simples em memória (sem dependências externas).
// Suficiente para uma instância única; para múltiplas réplicas use um store compartilhado.
const buckets = new Map();

// Limpeza periódica para evitar crescimento indefinido do Map.
const sweep = setInterval(() => {
  const agora = Date.now();
  for (const [chave, bucket] of buckets) {
    if (agora >= bucket.reset) buckets.delete(chave);
  }
}, 5 * 60 * 1000);
sweep.unref?.();

export function rateLimit({ windowMs = 60_000, max = 100, mensagem } = {}) {
  return (req, res, next) => {
    const chave = `${req.ip}:${req.baseUrl}${req.path}`;
    const agora = Date.now();
    let bucket = buckets.get(chave);

    if (!bucket || agora >= bucket.reset) {
      bucket = { count: 0, reset: agora + windowMs };
      buckets.set(chave, bucket);
    }

    bucket.count += 1;

    if (bucket.count > max) {
      return res.status(429).json({
        erro: mensagem || "Muitas requisições. Tente novamente em instantes.",
      });
    }

    next();
  };
}

export default rateLimit;
