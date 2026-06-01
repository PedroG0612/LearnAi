import { useState, useEffect } from "react";
import { getAdminStats } from "../../services/adminApi";
import type { AdminDashboardStats } from "../../services/adminApi";
import "./AdminDashboard.css";

/**
 * Painel Administrativo Principal (Admin Dashboard).
 * Exibe resumos estatísticos rápidos e a tabela de auditoria (admin_logs).
 */
const AdminDashboard = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminStats();
      setStats(data);
    } catch (err: any) {
      console.error("Erro ao carregar estatísticas admin:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível carregar os dados de gestão do servidor."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Buscando estatísticas do servidor...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="admin-error-container">
        <div className="admin-error-card">
          <h3>⚠️ Falha ao carregar Painel</h3>
          <p>{error}</p>
          <button onClick={loadStats} className="admin-btn-retry">
            Tentar carregar novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-view fade-in">
      <div className="admin-view-header">
        <h1>Painel de Controle</h1>
        <p>Monitore o desempenho acadêmico, engajamento e audite as modificações de conteúdo.</p>
      </div>

      {/* Cards de Estatísticas Rápidas */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="stat-card-title">Total de Alunos</div>
          <div className="stat-card-value">{stats.total_users}</div>
          <p className="stat-card-desc">Contas ativas cadastradas</p>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-title">Cursos no Catálogo</div>
          <div className="stat-card-value">{stats.total_courses}</div>
          <p className="stat-card-desc">Trilhas de conhecimento publicadas</p>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-title">Média de Conclusão Geral</div>
          <div className="stat-card-value">{stats.avg_completion_general}%</div>
          <p className="stat-card-desc">Percentual de progresso de todos os alunos</p>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-title">Estudantes Ativos (7 dias)</div>
          <div className="stat-card-value">{stats.active_users_7_days}</div>
          <p className="stat-card-desc">Acessaram a plataforma recentemente</p>
        </div>
      </div>

      {/* Tabela de Auditoria (Logs de Ações) */}
      <div className="admin-logs-section">
        <h2>Histórico Recente de Auditoria</h2>
        <p>Ações e alterações efetuadas por administradores na base de dados.</p>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Administrador</th>
                <th>Ação</th>
                <th>Recurso</th>
                <th>Descrição</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent_logs.length > 0 ? (
                stats.recent_logs.map((log) => (
                  <tr key={log.id}>
                    <td className="log-date">{formatDate(log.created_at)}</td>
                    <td className="log-author">{log.admin_name || `Admin ID ${log.admin_id}`}</td>
                    <td>
                      <span className={`log-badge badge-${log.action.toLowerCase()}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="log-target">{log.target_type}</td>
                    <td className="log-desc">{log.description}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="table-empty">
                    Nenhuma ação administrativa registrada até o momento.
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

export default AdminDashboard;
