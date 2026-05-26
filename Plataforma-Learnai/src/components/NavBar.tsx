import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/navbar.css";

const NavBar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const getInitials = (name?: string) => {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <div className="navbar-brand">
          <h1>🧠 LearnAI</h1>
          <p>Plataforma Inteligente de Estudos</p>
        </div>

        <div className="navbar-user">
          <div className="user-info">
            <h4>{user?.name || "Usuário"}</h4>
            <div className="user-stats">
              <span>⭐ Nível {user?.level || 1}</span>
              <span>🔥 {user?.xp || 0} XP</span>
            </div>
          </div>
          <button
            onClick={() => navigate("/profile")}
            className="user-avatar"
            title="Ir para Perfil"
          >
            {user?.avatar_url ? (
              <img
                src={user.avatar_url.startsWith("http") ? user.avatar_url : `http://localhost:5000${user.avatar_url}`}
                alt={user.name}
                className="navbar-avatar-img"
              />
            ) : (
              <div className="navbar-avatar-initials">
                {getInitials(user?.name)}
              </div>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
