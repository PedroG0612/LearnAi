import { NavLink, useNavigate } from "react-router-dom";

/**
 * Sidebar Exclusiva para o Painel Administrativo.
 * Oferece atalhos de gestão e funcionalidade de logout limpando o 'adminToken'.
 */
const AdminSidebar = () => {
  const navigate = useNavigate();

  const handleAdminLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  return (
    <aside className="admin-sidebar">
      {/* Cabeçalho da Sidebar */}
      <div className="admin-sidebar-brand">
        <h2>LearnAI</h2>
        <span className="admin-badge">Painel Admin</span>
      </div>

      {/* Navegação Principal */}
      <nav className="admin-sidebar-nav">
        <NavLink
          to="/admin/dashboard"
          className={({ isActive }) => `admin-nav-item ${isActive ? "active" : ""}`}
        >
          Painel Principal
        </NavLink>

        <NavLink
          to="/admin/courses"
          className={({ isActive }) => `admin-nav-item ${isActive ? "active" : ""}`}
        >
          Gerenciar Cursos
        </NavLink>

        <NavLink
          to="/admin/users"
          className={({ isActive }) => `admin-nav-item ${isActive ? "active" : ""}`}
        >
          Gerenciar Alunos
        </NavLink>
      </nav>

      {/* Botão de Saída */}
      <button onClick={handleAdminLogout} className="admin-btn-logout">
        Sair do Painel
      </button>
    </aside>
  );
};

export default AdminSidebar;
