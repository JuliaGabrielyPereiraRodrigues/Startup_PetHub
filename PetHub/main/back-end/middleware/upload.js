import multer from "multer";
import fs from "fs";

const IMAGE_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
};

const CHAT_EXT = {
  ...IMAGE_EXT,
  "application/pdf": ".pdf",
};

// Extensão derivada do mimetype, nunca do nome enviado pelo cliente.
const makeStorage = (pasta, prefixo, extMap) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = `uploads/${pasta}`;
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, `${prefixo}-${uniqueSuffix}${extMap[file.mimetype]}`);
    },
  });

const filtrar = (extMap) => (req, file, cb) => {
  if (extMap[file.mimetype]) {
    cb(null, true);
  } else {
    const erro = new Error(
      extMap === CHAT_EXT
        ? "Apenas imagens (JPEG, PNG, GIF, WebP) e PDF são permitidos"
        : "Apenas imagens (JPEG, PNG, GIF, WebP) são permitidas",
    );
    erro.status = 400;
    cb(erro, false);
  }
};

const opcoes = (pasta, prefixo, extMap) => ({
  storage: makeStorage(pasta, prefixo, extMap),
  fileFilter: filtrar(extMap),
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const uploadProdutos = multer(opcoes("produtos", "produto", IMAGE_EXT));
export const uploadServicos = multer(opcoes("servicos", "servico", IMAGE_EXT));
export const uploadAvatars = multer(opcoes("avatars", "avatar", IMAGE_EXT));
export const uploadChat = multer(opcoes("chat", "chat", CHAT_EXT));

export default { uploadProdutos, uploadServicos, uploadAvatars, uploadChat };
