const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const User = require("../models/User");
const Course = require("../models/Course");
const auth = require("../middlewares/auth");
const userController = require("../controllers/userController");

// Garante a existência do diretório de uploads
const uploadDir = path.join(__dirname, "../../uploads/avatars");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuração do Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user.id}_${Date.now()}${ext}`);
  }
});

// Filtro de arquivos por tipo mime
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Formato inválido. Apenas JPG, JPEG, PNG e WEBP são suportados."), false);
  }
};

// Instância do Multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // limite de 2MB
});

/**
 * Retorna as estatísticas rápidas de gamificação do usuário logado (Nível, XP, Streak, etc.).
 * Endpoint: GET /api/user/stats
 */
router.get("/user/stats", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const stats = await User.getUserStats(userId);
    
    if (!stats) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }
    
    return res.json(stats);
  } catch (error) {
    console.error("Erro ao buscar estatísticas do usuário:", error);
    return res.status(500).json({ 
      message: "Erro ao buscar estatísticas do usuário", 
      error: error.message 
    });
  }
});

/**
 * Retorna o perfil detalhado do usuário logado, incluindo informações cadastrais, 
 * histórico recente de ganhos de XP e o progresso em todos os cursos do catálogo.
 * Endpoint: GET /api/user/profile
 */
router.get("/user/profile", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // 1. Obter dados básicos do perfil do usuário
    const userSql = `
      SELECT id, name, email, level, xp, streak_days, avatar_url, created_at 
      FROM users 
      WHERE id = ?
    `;
    const users = await User.query(userSql, [userId]);
    if (users.length === 0) {
      return res.status(404).json({ message: "Usuário não encontrado" });
    }
    const user = users[0];

    // 2. Obter as últimas 10 ações no histórico de XP
    const xpHistorySql = `
      SELECT id, xp_gained, reason, created_at 
      FROM user_xp_history 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT 10
    `;
    const xpHistory = await User.query(xpHistorySql, [userId]);

    // 3. Obter a listagem de todos os cursos com o progresso real calculado para este usuário
    const courses = await Course.getCourses(userId);

    return res.json({
      user,
      xpHistory,
      courses
    });
  } catch (error) {
    console.error("Erro ao buscar perfil completo do usuário:", error);
    return res.status(500).json({ 
      message: "Erro ao buscar perfil completo do usuário", 
      error: error.message 
    });
  }
});

/**
 * Atualiza os dados de perfil do usuário logado.
 * Endpoint: PUT /api/user/profile
 */
router.put("/user/profile", auth, userController.updateProfile);

/**
 * Realiza o upload de foto de perfil (avatar).
 * Endpoint: POST /api/user/avatar
 */
router.post("/user/avatar", auth, (req, res, next) => {
  upload.single("avatar")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ 
          message: "O arquivo é muito grande. O limite máximo permitido é de 2MB." 
        });
      }
      return res.status(400).json({ message: `Erro no upload do arquivo: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
}, userController.uploadAvatar);

module.exports = router;
