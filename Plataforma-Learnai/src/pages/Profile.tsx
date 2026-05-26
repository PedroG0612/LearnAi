import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/NavBar";
import { getUserProfile, updateProfile, uploadAvatar } from "../services/api";
import type { User, Course, XpHistoryEntry } from "../types/index";
import "../styles/profile.css";

const Profile = () => {
  const { logout, updateUserProfile } = useAuth();

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [xpHistory, setXpHistory] = useState<XpHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Estados de Edição
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");
      
      const data = await getUserProfile();
      
      setProfileUser(data.user);
      setCourses(data.courses);
      setXpHistory(data.xpHistory);
      
      // Pré-preenche o campo de edição com o valor atual do banco
      setEditName(data.user.name);
    } catch (err: any) {
      console.error("Erro ao carregar perfil:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível carregar as informações detalhadas do perfil."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // Formata datas no padrão brasileiro pt-BR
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

  // Soma de aulas concluídas totalizadas do usuário
  const totalCompletedLessons = courses.reduce(
    (acc, curr) => acc + curr.completed_lessons,
    0
  );

  // Inicia o modo de edição inline
  const handleStartEdit = () => {
    if (profileUser) {
      setEditName(profileUser.name);
      setSelectedFile(null);
      setImagePreview(null);
      setSaveError("");
      setIsEditing(true);
    }
  };

  // Cancela a edição inline e limpa estados locais
  const handleCancel = () => {
    setIsEditing(false);
    setSelectedFile(null);
    setImagePreview(null);
    setSaveError("");
  };

  // Processa seleção do arquivo local e cria um preview instantâneo
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validação de tipo no frontend
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        setSaveError("Formato de arquivo inválido. Apenas JPG, JPEG, PNG e WEBP são aceitos.");
        return;
      }
      // Validação de tamanho no frontend (2MB)
      if (file.size > 2 * 1024 * 1024) {
        setSaveError("O arquivo é muito grande. O limite máximo permitido é de 2MB.");
        return;
      }

      setSaveError("");
      setSelectedFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Salva os dados modificados do perfil
  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!profileUser) return;

    if (!editName || editName.trim().length < 2) {
      setSaveError("O nome deve conter no mínimo 2 caracteres.");
      return;
    }

    setSaveLoading(true);
    setSaveError("");

    try {
      let finalAvatarUrl = profileUser.avatar_url || "";

      // 1. Se o usuário selecionou um arquivo local, faz o upload no servidor Express
      if (selectedFile) {
        const uploadRes = await uploadAvatar(selectedFile);
        finalAvatarUrl = uploadRes.avatarUrl;
      }

      // 2. Faz o update dos metadados cadastrais
      const updateRes = await updateProfile(editName.trim(), finalAvatarUrl);

      // 3. Atualiza o estado da página localmente
      setProfileUser(updateRes.user);

      // 4. Sincroniza em tempo real com o AuthContext (NavBar e Sidebar)
      updateUserProfile(updateRes.user.name, updateRes.user.avatar_url);

      setSuccessMessage("Perfil atualizado com sucesso!");
      setIsEditing(false);
      setSelectedFile(null);
      setImagePreview(null);

      // Limpa mensagem de sucesso em 3 segundos
      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (err: any) {
      console.error("Erro ao salvar dados de perfil:", err);
      setSaveError(
        err.response?.data?.message || 
        "Erro ao salvar alterações do perfil. Tente novamente."
      );
    } finally {
      setSaveLoading(false);
    }
  };

  // Auxiliar para gerar iniciais do nome de exibição
  const getInitials = (name?: string) => {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  };

  return (
    <div className="profile-dashboard-wrapper fade-in">
      <Sidebar />
      <div className="main-content">
        <Navbar />

        <div className="container mt-4">
          {successMessage && (
            <div className="profile-success-banner">
              <span>✔</span> {successMessage}
            </div>
          )}

          {loading ? (
            <div className="profile-page-loading">
              <div className="spinner"></div>
              <p>Carregando perfil do estudante...</p>
            </div>
          ) : error || !profileUser ? (
            <div className="profile-error-banner">
              <h4>⚠️ Falha na sincronização</h4>
              <p>{error || "Usuário não encontrado."}</p>
              <button onClick={loadProfile} className="btn-retry-profile">
                🔄 Tentar novamente
              </button>
            </div>
          ) : (
            <>
              {/* Card do Cabeçalho do Perfil (Modo Visualização / Edição) */}
              <div className="profile-header-card">
                {isEditing ? (
                  <form onSubmit={handleSave} className="profile-edit-form">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/jpeg,image/png,image/webp"
                      style={{ display: "none" }}
                    />
                    
                    <div className="profile-avatar-edit-container">
                      <div className="profile-avatar-circle" onClick={() => fileInputRef.current?.click()}>
                        {imagePreview ? (
                          <img src={imagePreview} alt="Preview" className="profile-avatar-img" />
                        ) : profileUser.avatar_url ? (
                          <img 
                            src={profileUser.avatar_url.startsWith("http") ? profileUser.avatar_url : `http://localhost:5000${profileUser.avatar_url}`} 
                            alt={profileUser.name} 
                            className="profile-avatar-img" 
                          />
                        ) : (
                          <div className="profile-avatar-initials-large">
                            {getInitials(editName || profileUser.name)}
                          </div>
                        )}
                        <div className="profile-avatar-overlay">
                          <span className="camera-icon">📷</span>
                        </div>
                      </div>
                      <p className="avatar-help-text">Clique sobre o círculo para alterar a foto</p>
                    </div>

                    <div className="profile-edit-fields">
                      <div className="profile-form-group">
                        <label htmlFor="profile-name">Nome Completo</label>
                        <input
                          id="profile-name"
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Seu nome"
                          required
                          disabled={saveLoading}
                        />
                      </div>

                      {saveError && <p className="profile-save-error">⚠️ {saveError}</p>}

                      <div className="profile-edit-actions">
                        <button 
                          type="button" 
                          onClick={handleCancel} 
                          className="btn-cancel-profile" 
                          disabled={saveLoading}
                        >
                          Cancelar
                        </button>
                        <button 
                          type="submit" 
                          className="btn-save-profile" 
                          disabled={saveLoading}
                        >
                          {saveLoading ? "Salvando..." : "Salvar"}
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="profile-view-mode">
                    <button onClick={handleStartEdit} className="btn-edit-profile-trigger">
                      Editar Perfil
                    </button>

                    <div className="profile-avatar-display-container">
                      {profileUser.avatar_url ? (
                        <img 
                          src={profileUser.avatar_url.startsWith("http") ? profileUser.avatar_url : `http://localhost:5000${profileUser.avatar_url}`} 
                          alt={profileUser.name} 
                          className="profile-avatar-img" 
                        />
                      ) : (
                        <div className="profile-avatar-initials-large">
                          {getInitials(profileUser.name)}
                        </div>
                      )}
                    </div>

                    <h1 className="profile-display-name">{profileUser.name}</h1>
                    <p className="profile-display-email">{profileUser.email}</p>
                  </div>
                )}
              </div>

              {/* Grid Principal do Perfil */}
              <div className="profile-grid">
                {/* 1. ESTATÍSTICAS GERAIS */}
                <section className="profile-info-section">
                  <h2>Estatísticas Gerais</h2>
                  <div className="stats-list">
                    <div className="stat-item">
                      <span className="stat-name">Nível Atual:</span>
                      <span className="stat-value highlighted">Lv. {profileUser.level}</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-name">Pontos de XP:</span>
                      <span className="stat-value highlighted">{profileUser.xp} XP</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-name">Estudos Concluídos:</span>
                      <span className="stat-value highlighted">{totalCompletedLessons} aulas</span>
                    </div>
                    <div className="stat-item">
                      <span className="stat-name">Sequência Diária:</span>
                      <span className="stat-value streak-value">🔥 {profileUser.streak_days} {profileUser.streak_days === 1 ? "dia" : "dias"}</span>
                    </div>
                  </div>
                </section>

                {/* 2. CONFIGURAÇÕES */}
                <section className="profile-info-section">
                  <h2>Configurações</h2>
                  <div className="settings-list">
                    <div className="setting-item">
                      <span>Notificações por Email</span>
                      <input type="checkbox" defaultChecked />
                    </div>
                    <div className="setting-item">
                      <span>Desafios da Comunidade</span>
                      <input type="checkbox" defaultChecked />
                    </div>
                    <div className="setting-item">
                      <span>Relatório de Estudos</span>
                      <input type="checkbox" defaultChecked />
                    </div>
                  </div>
                </section>

                {/* 3. PROGRESSO EM CADA CURSO */}
                <section className="profile-info-section full-width-section">
                  <h2>Progresso Real por Curso</h2>
                  <div className="profile-courses-list">
                    {courses.map((course) => (
                      <div key={course.id} className="profile-course-item">
                        <div className="profile-course-header">
                          <div className="course-title-block">
                            <span className="course-icon">{course.icon_url}</span>
                            <h4>{course.title}</h4>
                          </div>
                          <span className="course-stats-label">
                            {course.completed_lessons} de {course.total_lessons} aulas ({Math.round(course.progress_percentage)}%)
                          </span>
                        </div>
                        
                        {/* Barra de Progresso Real */}
                        <div className="course-progress-container">
                          <div 
                            className="course-progress-fill" 
                            style={{ width: `${course.progress_percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* 4. HISTÓRICO DE XP */}
                <section className="profile-info-section full-width-section">
                  <h2>Histórico de Experiência (XP)</h2>
                  <div className="xp-history-timeline">
                    {xpHistory.length > 0 ? (
                      xpHistory.map((history) => (
                        <div key={history.id} className="xp-history-item">
                          <div className="xp-item-info">
                            <span className="xp-item-reason">{history.reason}</span>
                            <span className="xp-item-date">{formatDate(history.created_at)}</span>
                          </div>
                          <span className={`xp-item-badge ${history.xp_gained >= 50 ? "gold" : ""}`}>
                            +{history.xp_gained} XP
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="timeline-empty">Nenhum ganho de XP registrado ainda. Conclua uma aula para começar!</p>
                    )}
                  </div>
                </section>
              </div>

              {/* Botões de Ação Inferiores */}
              <div className="profile-actions">
                <button className="btn-reload-profile" onClick={loadProfile}>
                  Recarregar Dados
                </button>
                <button onClick={logout} className="btn-logout-profile">
                  Sair da Plataforma
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;