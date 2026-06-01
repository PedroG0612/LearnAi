import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getAdminUserDetail, updateAdminUser } from "../../services/adminApi";
import type { AdminUserDetailResponse } from "../../services/adminApi";
import "./AdminUserDetail.css";

/**
 * Tela de Detalhes do Aluno (AdminUserDetail).
 * Mostra o progresso do aluno por curso, histórico de XP e permite a alteração manual de XP, Streak, Nível e Dados cadastrais via Modal.
 */
const AdminUserDetail = () => {
  const { id } = useParams<{ id: string }>();
  const userId = Number(id);

  const [userDetail, setUserDetail] = useState<AdminUserDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Estados do Modal de Edição
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editLevel, setEditLevel] = useState(1);
  const [editXp, setEditXp] = useState(0);
  const [editStreak, setEditStreak] = useState(0);
  const [actionLoading, setActionLoading] = useState(false);

  const loadUserDetail = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminUserDetail(userId);
      setUserDetail(data);

      // Preenche os campos do modal
      setEditName(data.user.name);
      setEditEmail(data.user.email);
      setEditLevel(data.user.level);
      setEditXp(data.user.xp);
      setEditStreak(data.user.streak_days);
    } catch (err: any) {
      console.error("Erro ao carregar detalhes do estudante:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível carregar as informações detalhadas deste aluno."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isNaN(userId)) {
      loadUserDetail();
    }
  }, [userId]);

  const handleUpdateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setActionLoading(true);

    const payload = {
      name: editName,
      email: editEmail,
      level: Number(editLevel),
      xp: Number(editXp),
      streak_days: Number(editStreak),
    };

    try {
      await updateAdminUser(userId, payload);
      alert("Perfil do aluno atualizado com sucesso!");
      setShowEditModal(false);
      loadUserDetail(); // Recarrega os dados atualizados
    } catch (err: any) {
      console.error("Erro ao salvar dados do aluno:", err);
      alert(
        err.response?.data?.message || 
        "Erro ao atualizar dados do aluno. Verifique se o e-mail não está duplicado."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return "Nunca estudou";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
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
        <p>Carregando informações do aluno...</p>
      </div>
    );
  }

  if (error || !userDetail) {
    return (
      <div className="admin-error-container">
        <div className="admin-error-card">
          <h3>⚠️ Erro de Carregamento</h3>
          <p>{error || "Aluno não encontrado."}</p>
          <Link to="/admin/users" className="admin-btn-retry" style={{ display: "inline-block", textDecoration: "none" }}>
            Voltar para Alunos
          </Link>
        </div>
      </div>
    );
  }

  const { user, progresses, xpHistory } = userDetail;

  return (
    <div className="admin-user-detail-view fade-in">
      {/* Cabeçalho */}
      <div className="admin-view-header-row">
        <div className="admin-view-header">
          <Link to="/admin/users" className="btn-back-link">
            ← Voltar para Alunos
          </Link>
          <h1>Aluno: {user.name}</h1>
          <p>E-mail da conta: {user.email} | Membro desde: {new Date(user.created_at).toLocaleDateString("pt-BR")}</p>
        </div>

        <button onClick={() => setShowEditModal(true)} className="admin-btn-primary">
          ✏️ Editar Estatísticas
        </button>
      </div>

      {/* Cards de Métricas */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="stat-card-title">Nível Acadêmico</div>
          <div className="stat-card-value" style={{ color: "#3b82f6" }}>Lv. {user.level}</div>
          <p className="stat-card-desc">Recalculado a cada 100 XP</p>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-title">XP Acumulado</div>
          <div className="stat-card-value" style={{ color: "#10b981" }}>{user.xp} XP</div>
          <p className="stat-card-desc">Pontuação geral do estudante</p>
        </div>

        <div className="admin-stat-card">
          <div className="stat-card-title">Estudos Diários (Streak)</div>
          <div className="stat-card-value" style={{ color: "#f59e0b" }}>🔥 {user.streak_days}</div>
          <p className="stat-card-desc">Última prática: {formatDate(user.last_study_date)}</p>
        </div>
      </div>

      {/* Grid Inferior: Progresso por curso + Histórico de XP */}
      <div className="detail-bottom-grid">
        {/* Tabela de Progresso nos Cursos */}
        <section className="admin-detail-section">
          <h2>Progresso nos Cursos</h2>
          <p>Progresso dinâmico de conclusão das trilhas em tempo real.</p>
          
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Curso</th>
                  <th>Aulas Feitas</th>
                  <th>Progresso (%)</th>
                </tr>
              </thead>
              <tbody>
                {progresses.length > 0 ? (
                  progresses.map((p) => (
                    <tr key={p.course_id}>
                      <td className="user-detail-course-cell">
                        <span>{p.icon_url}</span>
                        <strong>{p.title}</strong>
                      </td>
                      <td className="user-detail-lessons-cell">
                        {p.completed_lessons} de {p.total_lessons} aulas
                      </td>
                      <td className="user-detail-progress-cell">
                        <div className="progress-bar-cell">
                          <span>{Math.round(p.percentage)}%</span>
                          <div className="progress-bar-tiny">
                            <div 
                              className="progress-bar-tiny-fill"
                              style={{ width: `${p.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="table-empty">Sem progresso em cursos.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Histórico de Conquistas (XP) */}
        <section className="admin-detail-section">
          <h2>Histórico de Atividades (XP)</h2>
          <p>Últimas conquistas e atividades realizadas pelo estudante.</p>
          
          <div className="admin-xp-timeline">
            {xpHistory.length > 0 ? (
              xpHistory.map((history) => (
                <div key={history.id} className="admin-xp-timeline-item">
                  <div className="xp-item-info">
                    <strong>{history.reason}</strong>
                    <span>{formatDate(history.created_at)}</span>
                  </div>
                  <span className={`xp-item-badge ${history.xp_gained >= 50 ? "gold" : ""}`}>
                    +{history.xp_gained} XP
                  </span>
                </div>
              ))
            ) : (
              <p className="timeline-empty">Nenhum registro de XP para este estudante até o momento.</p>
            )}
          </div>
        </section>
      </div>

      {/* MODAL DE EDIÇÃO DOS DADOS DO ALUNO */}
      {showEditModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-card pop-in">
            <div className="modal-header">
              <h3>Editar Dados e Conquistas</h3>
              <button onClick={() => setShowEditModal(false)} className="btn-close-modal">✖</button>
            </div>

            <form onSubmit={handleUpdateUser} className="admin-modal-form">
              <div className="admin-form-group">
                <label htmlFor="edit-name">Nome Completo</label>
                <input
                  id="edit-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  disabled={actionLoading}
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="edit-email">E-mail Cadastrado</label>
                <input
                  id="edit-email"
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                  disabled={actionLoading}
                />
              </div>

              <div className="form-row-grid">
                <div className="admin-form-group">
                  <label htmlFor="edit-level">Nível (Level)</label>
                  <input
                    id="edit-level"
                    type="number"
                    min={1}
                    value={editLevel}
                    onChange={(e) => setEditLevel(Number(e.target.value))}
                    required
                    disabled={actionLoading}
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="edit-xp">XP Total</label>
                  <input
                    id="edit-xp"
                    type="number"
                    min={0}
                    value={editXp}
                    onChange={(e) => setEditXp(Number(e.target.value))}
                    required
                    disabled={actionLoading}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label htmlFor="edit-streak">Sequência (Streak - dias)</label>
                <input
                  id="edit-streak"
                  type="number"
                  min={0}
                  value={editStreak}
                  onChange={(e) => setEditStreak(Number(e.target.value))}
                  required
                  disabled={actionLoading}
                />
              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  onClick={() => setShowEditModal(false)} 
                  className="btn-cancel-modal"
                  disabled={actionLoading}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn-save-modal"
                  disabled={actionLoading}
                >
                  {actionLoading ? "Salvando..." : "💾 Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserDetail;
