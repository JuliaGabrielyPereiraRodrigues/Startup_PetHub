import fs from "fs";

// Validação do conteúdo real do arquivo (magic numbers), além do mimetype/extensão.
const assinaturaValida = (buffer) => {
  const hex = buffer.toString("hex").toLowerCase();

  if (hex.startsWith("ffd8ff")) return true; // JPEG
  if (hex.startsWith("89504e470d0a1a0a")) return true; // PNG
  if (hex.startsWith("47494638")) return true; // GIF
  if (hex.startsWith("25504446")) return true; // PDF
  if (
    hex.startsWith("52494646") &&
    buffer.length >= 12 &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return true; // WebP
  }

  return false;
};

export function validarConteudoArquivo(req, res, next) {
  if (!req.file) return next();

  try {
    const fd = fs.openSync(req.file.path, "r");
    const buffer = Buffer.alloc(12);
    fs.readSync(fd, buffer, 0, 12, 0);
    fs.closeSync(fd);

    if (!assinaturaValida(buffer)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        erro: "O conteúdo do arquivo não corresponde a uma imagem ou PDF válido",
      });
    }

    next();
  } catch {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(400).json({ erro: "Não foi possível validar o arquivo enviado" });
  }
}

export default validarConteudoArquivo;
