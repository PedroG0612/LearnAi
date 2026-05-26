import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserStats } from "../services/api";
import "../styles/sidebar.css";

const Sidebar = () => {
  const { logout, user } = useAuth();
  
  // Estados para gerenciar as estatísticas reais vindas da API MySQL
  const [stats, setStats] = useState<{ level: number; xp: number } | null>(null);

  // Função assíncrona para buscar as estatísticas reais do banco
  const fetchSidebarStats = async () => {
    try {
      const data = await getUserStats();
      setStats({
        level: data.level,
        xp: data.xp,
      });
    } catch (error) {
      console.error("Erro ao buscar estatísticas da Sidebar no MySQL:", error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSidebarStats();
    }

    // Registra o ouvinte de eventos globais
    // Quando uma aula é concluída em outra página, esse evento é disparado
    const handleStatsUpdate = () => {
      fetchSidebarStats();
    };

    window.addEventListener("stats-updated", handleStatsUpdate);

    return () => {
      window.removeEventListener("stats-updated", handleStatsUpdate);
    };
  }, [user]);

  // Fallback seguro: se a API ainda não respondeu, utiliza os dados do contexto
  const displayLevel = stats ? stats.level : (user?.level || 1);
  const displayXp = stats ? stats.xp : (user?.xp || 0);

  // Calcula a porcentagem do progresso até o próximo nível (cada nível = 100 XP)
  // Ex: Nível 1 vai de 0 a 100 XP. O XP residual é displayXp % 100
  const xpInCurrentLevel = displayXp % 100;

  return (
    <aside className="sidebar">
      {/* Logotipo da plataforma */}
      <div className="sidebar-brand">
        <h2>LearnAI</h2>
      </div>

      {/* Menu de links verticais */}
      <nav className="sidebar-nav">
        <NavLink 
          to="/dashboard" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          Dashboard
        </NavLink>
        
        <NavLink 
          to="/courses" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          Cursos
        </NavLink>
        
        <NavLink 
          to="/study" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          Estudar
        </NavLink>
        
        <NavLink 
          to="/ai-chat" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          IA Chat
        </NavLink>
        
        <NavLink 
          to="/profile" 
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
        >
          Perfil
        </NavLink>
      </nav>

      {/* Bloco de estatísticas rápidas do usuário com dados 100% dinâmicos */}
      <div className="sidebar-stats">
        <div className="sidebar-stat-row">
          <div className="stat-item">
            <span className="stat-label">Nível</span>
            <span className="stat-value" style={{ color: "#00d9ff" }}>{displayLevel}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">XP Total</span>
            <span className="stat-value">{displayXp}</span>
          </div>
        </div>

        {/* Barra visual de progresso de nível micro-animada */}
        <div className="sidebar-xp-bar-container" style={{ width: "100%", height: "6px", background: "rgba(255, 255, 255, 0.1)", borderRadius: "3px", marginTop: "12px", overflow: "hidden" }}>
          <div 
            className="sidebar-xp-bar-fill" 
            style={{ 
              width: `${xpInCurrentLevel}%`, 
              height: "100%", 
              background: "linear-gradient(90deg, #00d9ff, #3b82f6)", 
              borderRadius: "3px", 
              transition: "width 0.4s ease-out" 
            }}
          />
        </div>
        <span style={{ fontSize: "10px", color: "var(--text-secondary)", marginTop: "4px", display: "block", textAlign: "right" }}>
          {xpInCurrentLevel}/100 XP para o Nível {displayLevel + 1}
        </span>
      </div>

      {/* Botão de Logout */}
      <button onClick={logout} className="btn-logout">
        Sair
      </button>
    </aside>
  );
};

export default Sidebar;