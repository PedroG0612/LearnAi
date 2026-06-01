import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../../services/adminApi";
import "./AdminLogin.css";

/**
 * Página de Login Exclusiva para Administradores.
 * Fornece interface limpa e autentica credenciais administrativas salvando o 'adminToken'.
 */
const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Se já estiver autenticado como admin, redireciona diretamente para o dashboard
  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");
    if (adminToken) {
      navigate("/admin/dashboard");
    }
  }, [navigate]);

  const handleAdminLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await adminLogin(email, password);
      localStorage.setItem("adminToken", data.token);
      navigate("/admin/dashboard");
    } catch (err: any) {
      console.error("Erro ao autenticar administrador:", err);
      setError(
        err.response?.data?.message || 
        "Falha ao realizar login. Verifique suas credenciais de administrador."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page fade-in">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <div className="admin-logo">🧠 LearnAI</div>
          <span className="admin-login-badge">Painel Administrativo</span>
        </div>

        <form onSubmit={handleAdminLogin} className="admin-login-form">
          <h2>Acesso de Administrador</h2>
          <p>Digite suas credenciais corporativas abaixo para fazer login.</p>

          {error && <div className="admin-error-message">{error}</div>}

          <div className="admin-form-group">
            <label htmlFor="admin-email">E-mail</label>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@learnai.com"
              required
              disabled={loading}
            />
          </div>

          <div className="admin-form-group">
            <label htmlFor="admin-password">Senha</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="admin-btn-login" disabled={loading}>
            {loading ? "Autenticando..." : "Entrar como Admin"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
