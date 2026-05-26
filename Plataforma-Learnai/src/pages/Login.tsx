import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/login.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro ao fazer login. Verifique suas credenciais.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page fade-in">
      {/* LADO ESQUERDO: AZUL ELÉTRICO E FRASES DE IMPACTO */}
      <div className="login-side-left">
        <div className="login-left-content">
          <div className="login-left-logo">
            <span>🧠</span> LearnAI
          </div>
          <h1 className="login-left-title">Potencialize seus estudos com o poder da Inteligência Artificial.</h1>
          <p className="login-left-subtitle">
            Acesse uma experiência de aprendizado gamificada, com assistente inteligente 24/7 e trilhas interativas pensadas para você.
          </p>
        </div>
      </div>

      {/* LADO DIREITO: BRANCO COM FORMULÁRIO */}
      <div className="login-side-right">
        <div className="login-form-container">
          <form onSubmit={handleLogin} className="login-form">
            <h2>Bem-vindo de volta!</h2>
            <p>Faça login para continuar sua jornada de estudos.</p>

            {error && <div className="login-error">{error}</div>}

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

            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? "⏳ Entrando..." : "🚪 Entrar na plataforma"}
            </button>
          </form>

          {/* Links de navegação */}
          <div className="login-footer">
            <p>
              Não tem uma conta? <Link to="/register">Crie uma grátis</Link>
            </p>
          </div>

          {/* Dados de Teste (mantidos e estilizados com carinho) */}
          <div className="test-credentials">
            <h4>💡 Conta de Demonstração:</h4>
            <p><strong>Email:</strong> teste@example.com</p>
            <p><strong>Senha:</strong> 123456</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;