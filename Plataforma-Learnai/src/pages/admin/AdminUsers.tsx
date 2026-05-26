import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAdminUsers, deleteAdminUser } from "../../services/adminApi";
import type { User } from "../../types";
import "./AdminUsers.css";

/**
 * Tela de Listagem e Gestão de Alunos (AdminUsers).
 * Fornece filtros por texto (nome/email) e permite abrir detalhes do aluno ou excluí-lo do sistema.
 */
const AdminUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminUsers();
      setUsers(data);
    } catch (err: any) {
      console.error("Erro ao carregar usuários adm:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível recuperar a listagem de alunos."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleDelete = async (userId: number, name: string) => {
    const confirmed = window.confirm(
      `ATENÇÃO: Você tem certeza de que deseja excluir o aluno "${name}"?\n` +
      `Isso removerá PERMANENTEMENTE a conta dele, histórico de estudos, XP e progresso.`
    );

    if (!confirmed) return;

    try {
      await deleteAdminUser(userId);
      alert(`Aluno "${name}" excluído com sucesso.`);
      loadUsers();
    } catch (err: any) {
      console.error("Erro ao deletar usuário:", err);
      alert(
        err.response?.data?.message || 
        "Ocorreu um erro ao excluir o aluno. Tente novamente."
      );
    }
  };

  // Filtra os usuários dinamicamente com base na busca
  const filteredUsers = users.filter((u) => {
    const query = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(query) || 
      u.email.toLowerCase().includes(query)
    );
  });

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("pt-BR");
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Buscando listagem de estudantes...</p>
      </div>
    );
  }

  return (
    <div className="admin-users-view fade-in">
      <div className="admin-view-header">
        <h1>Gerenciamento de Alunos</h1>
        <p>Monitore o engajamento dos estudantes, ajuste pontuações manualmente ou exclua contas.</p>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="admin-filter-bar">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar por nome ou e-mail do aluno..."
            className="admin-search-input"
          />
        </div>
      </div>

      {error && (
        <div className="admin-error-banner" style={{ marginBottom: "20px" }}>
          <span>⚠️ {error}</span>
          <button onClick={loadUsers} className="admin-btn-retry">Recarregar</button>
        </div>
      )}

      {/* Tabela de Estudantes */}
      <div className="admin-table-container">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>E-mail</th>
                <th style={{ textAlign: "center" }}>Nível</th>
                <th style={{ textAlign: "center" }}>XP Acumulado</th>
                <th style={{ textAlign: "center" }}>Cursos Ativos</th>
                <th>Data Cadastro</th>
                <th style={{ textAlign: "right" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="user-table-id">#{u.id}</td>
                    <td className="user-table-name">{u.name}</td>
                    <td className="user-table-email">{u.email}</td>
                    <td className="user-table-level" style={{ textAlign: "center" }}>
                      <span className="level-badge">Lv. {u.level}</span>
                    </td>
                    <td className="user-table-xp" style={{ textAlign: "center" }}>{u.xp} XP</td>
                    <td className="user-table-active" style={{ textAlign: "center" }}>
                      {/* u.active_courses vem da query personalizada do Express */}
                      <span className="active-courses-count">
                        {(u as any).active_courses || 0}
                      </span>
                    </td>
                    <td className="user-table-date">{formatDate(u.created_at)}</td>
                    <td className="user-table-actions">
                      <div className="actions-button-group">
                        <Link to={`/admin/users/${u.id}`} className="btn-action-edit">
                          Ver Detalhes
                        </Link>
                        <button
                          onClick={() => handleDelete(u.id, u.name)}
                          className="btn-action-delete"
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="table-empty">
                    Nenhum aluno encontrado correspondente à busca.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
