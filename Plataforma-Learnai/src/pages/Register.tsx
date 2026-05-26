import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/register.css";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("As senhas não coincidem");
      return;
    }

    if (password.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres");
      return;
    }

    setLoading(true);

    try {
      await register(email, password, name);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro ao registrar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page fade-in">
      {/* LADO ESQUERDO: AZUL ELÉTRICO E FRASES DE IMPACTO */}
      <div className="register-side-left">
        <div className="register-left-content">
          <div className="login-left-logo">
            <span>🧠</span> LearnAI
          </div>
          <h1 className="register-left-title">Faça parte do futuro da educação digital.</h1>
          <p className="register-left-subtitle">
            Crie sua conta agora mesmo e desbloqueie uma jornada completa com IA, gamificação e foco acelerado.
          </p>
        </div>
      </div>

      {/* LADO DIREITO: BRANCO COM FORMULÁRIO */}
      <div className="register-side-right">
        <div className="register-form-container">
          <form onSubmit={handleRegister} className="register-form">
            <h2>Criar Conta</h2>
            <p>Cadastre-se rapidamente para começar a estudar.</p>

            {error && <div className="register-error">{error}</div>}

            <div className="form-group">
              <label htmlFor="name">Nome Completo</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmar Senha</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="btn-register" disabled={loading}>
              {loading ? "⏳ Criando Conta..." : "✅ Registrar"}
            </button>
          </form>

          {/* Navegação rodapé */}
          <div className="register-footer">
            <p>
              Já tem uma conta? <Link to="/login">Fazer login</Link>
            </p>
          </div>

          {/* Bloco de Benefícios da plataforma */}
          <div className="register-benefits">
            <h4>🎁 Benefícios da Plataforma LearnAI:</h4>
            <ul>
              <li>🚀 Assistente IA disponível 24/7</li>
              <li>🔥 Gamificação inteligente com XP e Níveis</li>
              <li>⏱️ Pomodoro Timer integrado para foco</li>
              <li>📊 Análises detalhadas de desempenho</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;