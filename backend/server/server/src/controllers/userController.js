const User = require("../models/User");

/**
 * Atualiza o nome e o avatar_url do usuário autenticado no banco de dados.
 * Endpoint: PUT /api/user/profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, avatar_url } = req.body;

    // Validação estrita dos dados recebidos
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({ 
        message: "O nome é obrigatório e deve conter no mínimo 2 caracteres." 
      });
    }

    // Limpa espaços extras
    const sanitizedName = name.trim();

    // Atualiza no banco de dados
    const updateSql = "UPDATE users SET name = ?, avatar_url = ? WHERE id = ?";
    await User.query(updateSql, [sanitizedName, avatar_url || null, userId]);

    // Recupera o registro atualizado para retornar na resposta
    const selectSql = `
      SELECT id, name, email, level, xp, streak_days, avatar_url, created_at 
      FROM users 
      WHERE id = ?
    `;
    const users = await User.query(selectSql, [userId]);
    
    if (users.length === 0) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    const updatedUser = users[0];

    return res.json({
      message: "Perfil atualizado com sucesso!",
      user: updatedUser
    });
  } catch (error) {
    console.error("Erro ao atualizar perfil do usuário:", error);
    return res.status(500).json({
      message: "Ocorreu um erro ao atualizar o perfil no servidor.",
      error: error.message
    });
  }
};

/**
 * Retorna a URL pública da imagem recém-enviada via Multer.
 * Endpoint: POST /api/user/avatar
 */
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        message: "Nenhum arquivo enviado ou o formato do arquivo não é suportado." 
      });
    }

    // Retorna a URL de acesso público
    const fileUrl = `/uploads/avatars/${req.file.filename}`;

    return res.status(201).json({
      message: "Avatar enviado com sucesso!",
      avatarUrl: fileUrl
    });
  } catch (error) {
    console.error("Erro ao fazer upload de avatar:", error);
    return res.status(500).json({
      message: "Erro interno no servidor ao fazer upload de avatar.",
      error: error.message
    });
  }
};
