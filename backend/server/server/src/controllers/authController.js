const db = require("../database/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  const hash = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hash],
    (err, result) => {
      if (err) {
        // Tratamento de erro mais amigável
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({ message: "Email já cadastrado" });
        }

        console.error("Erro ao criar usuário:", err);
        return res.status(500).json({ message: "Erro ao criar usuário", error: err.sqlMessage || err.message });
      }

      res.json({ message: "Usuário criado" });
    }
  );
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (result.length === 0) {
        return res.status(404).json({
          message: "Usuário não encontrado"
        });
      }

      const user = result[0];

      const validPassword = await bcrypt.compare(
        password,
        user.password
      );

      if (!validPassword) {
        return res.status(401).json({
          message: "Senha inválida"
        });
      }

      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "7d"
        }
      );

      res.json({
        token,
        user
      });
    }
  );
};