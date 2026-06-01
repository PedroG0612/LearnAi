const jwt = require("jsonwebtoken");

/**
 * Middleware de Autenticação Exclusivo para Administradores.
 * Valida se o token JWT está presente no cabeçalho Authorization e se a role decodificada é 'admin'.
 * Em caso de falha ou perfil incorreto, barra o acesso retornando HTTP 401 ou 403.
 */
module.exports = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({
      message: "Não autorizado: Token de administrador não fornecido.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Validação estrita de perfil administrativo
    if (decoded.role !== "admin") {
      return res.status(403).json({
        message: "Acesso proibido: Privilégios administrativos requeridos.",
      });
    }

    // Vincula os metadados do admin autenticado no objeto do Express (req.admin)
    req.admin = decoded;
    next();
  } catch (error) {
    console.error("Falha na autenticação do token Admin:", error.message);
    return res.status(401).json({
      message: "Não autorizado: Token administrativo inválido ou expirado.",
    });
  }
};
