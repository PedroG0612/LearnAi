import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCourseById, getCourseLessons, completeLesson } from "../services/api";
import { useAuth } from "../context/AuthContext";
import type { Course, Lesson } from "../types";
import "../styles/coursepage.css";

const CoursePage = () => {
  const { id } = useParams<{ id: string }>();
  const courseId = Number(id);
  const navigate = useNavigate();
  const { updateUserXP } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // Carrega os dados do curso e das aulas
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      
      const courseData = await getCourseById(courseId);
      const lessonsData = await getCourseLessons(courseId);

      setCourse(courseData);
      setLessons(lessonsData);

      // Define a primeira aula como ativa por padrão se nenhuma estiver selecionada
      if (lessonsData.length > 0) {
        setActiveLesson(lessonsData[0]);
      }
    } catch (err: any) {
      console.error("Erro ao carregar dados do curso:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível carregar as aulas deste curso. Verifique sua conexão."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isNaN(courseId)) {
      fetchData();
    } else {
      setError("ID do curso inválido.");
      setLoading(false);
    }
  }, [courseId]);

  // Função para marcar a aula atual como concluída
  const handleCompleteLesson = async () => {
    if (!activeLesson || !course || actionLoading) return;
    setActionLoading(true);

    try {
      const response = await completeLesson(course.id, activeLesson.id);

      // Atualiza o estado da aula atual localmente
      setLessons((prevLessons) =>
        prevLessons.map((l) =>
          l.id === activeLesson.id ? { ...l, completed: true } : l
        )
      );
      
      setActiveLesson((prev) => (prev ? { ...prev, completed: true } : null));

      // Atualiza o XP local no AuthContext
      updateUserXP(10);

      // Se concluiu o curso inteiro e ganhou o bônus de 50 XP
      if (response.courseCompletedBonus) {
        updateUserXP(50);
        setShowCelebration(true);
        // Oculta a celebração após 6 segundos
        setTimeout(() => setShowCelebration(false), 6000);
      }

      // Dispara evento global para a Sidebar re-buscar as estatísticas do servidor
      window.dispatchEvent(new Event("stats-updated"));

      // Recarrega informações do curso para atualizar a barra de progresso no cabeçalho
      const updatedCourse = await getCourseById(course.id);
      setCourse(updatedCourse);
    } catch (err: any) {
      alert(
        err.response?.data?.message || 
        "Erro ao concluir a aula. Tente novamente."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Calcula estatísticas locais de progresso para a barra de progresso no topo
  const completedCount = lessons.filter((l) => l.completed).length;
  const totalCount = lessons.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isCourseFinished = completedCount === totalCount && totalCount > 0;

  if (loading) {
    return (
      <div className="course-page-loading">
        <div className="spinner"></div>
        <p>Preparando sua sala de aula LearnAI...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="course-page-error">
        <div className="error-card">
          <h2>⚠️ Erro ao carregar curso</h2>
          <p>{error || "Curso não encontrado no sistema."}</p>
          <button onClick={() => navigate("/courses")} className="btn-back-error">
            Voltar para Cursos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="course-classroom fade-in">
      {/* Banner de Celebração de Curso Concluído */}
      {showCelebration && (
        <div className="celebration-banner-overlay">
          <div className="celebration-card pop-in">
            <span className="celebration-icon">🎉</span>
            <h2>Curso Concluído com Sucesso!</h2>
            <p>Você dominou todas as aulas de <strong>{course.title}</strong>.</p>
            <div className="xp-badge-bonus">+50 XP Bônus</div>
            <button onClick={() => setShowCelebration(false)} className="btn-close-celebration">
              Continuar Aprendendo
            </button>
          </div>
        </div>
      )}

      {/* CABEÇALHO DO CURSO COM BARRA DE PROGRESSO */}
      <header className="classroom-header">
        <div className="header-left">
          <button onClick={() => navigate("/courses")} className="btn-back-classroom">
            ← Voltar
          </button>
          <div className="classroom-title-area">
            <span className="course-icon-badge">{course.icon_url}</span>
            <div>
              <h1>{course.title}</h1>
              <p className="course-category-tag">{course.category}</p>
            </div>
          </div>
        </div>

        <div className="header-right-progress">
          <div className="progress-info-text">
            <span>{completedCount} de {totalCount} aulas concluídas</span>
            <span className="progress-percentage-badge">{progressPercent}%</span>
          </div>
          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </header>

      {/* ÁREA PRINCIPAL: SIDEBAR DE AULAS + VISUALIZADOR */}
      <div className="classroom-body">
        {/* SIDEBAR DE AULAS */}
        <aside className="classroom-sidebar">
          <h3>Aulas do Curso</h3>
          <div className="lessons-list">
            {lessons.map((lesson, idx) => {
              const isActive = activeLesson?.id === lesson.id;
              return (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`lesson-item-btn ${isActive ? "active" : ""} ${
                    lesson.completed ? "completed" : ""
                  }`}
                >
                  <span className="lesson-number">{idx + 1}</span>
                  <div className="lesson-item-info">
                    <span className="lesson-item-title">{lesson.title}</span>
                    <span className="lesson-item-desc">
                      {Math.floor(lesson.duration_seconds / 60)} min
                    </span>
                  </div>
                  {lesson.completed && <span className="completed-check">✅</span>}
                </button>
              );
            })}
          </div>
        </aside>

        {/* VISUALIZADOR DA AULA SELECIONADA */}
        <main className="classroom-content">
          {activeLesson ? (
            <div className="lesson-viewer fade-in" key={activeLesson.id}>
              {/* VÍDEO DA AULA (YOUTUBE EMBED) */}
              {activeLesson.video_url && (
                <div className="video-player-wrapper">
                  <iframe
                    src={activeLesson.video_url}
                    title={activeLesson.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  ></iframe>
                </div>
              )}

              {/* DETALHES E LEITURA DA AULA */}
              <div className="lesson-details-card">
                <div className="lesson-header-row">
                  <h2>{activeLesson.title}</h2>
                  
                  {activeLesson.completed ? (
                    <div className="badge-lesson-done">✅ Aula Concluída</div>
                  ) : (
                    <button
                      onClick={handleCompleteLesson}
                      disabled={actionLoading}
                      className="btn-complete-lesson"
                    >
                      {actionLoading ? "Processando..." : "✔ Marcar como Concluída (+10 XP)"}
                    </button>
                  )}
                </div>

                <p className="lesson-description-text">{activeLesson.description}</p>

                <hr className="divider-classroom" />

                {/* LEITURA COMPLEMENTAR */}
                <div className="lesson-reading-content">
                  <h3>📖 Leitura e Conteúdo da Aula</h3>
                  <div className="reading-text-body">
                    {activeLesson.content_text.split("\n\n").map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>
                </div>

                {/* Banner Estático caso o curso todo esteja completo */}
                {isCourseFinished && (
                  <div className="course-completed-static-banner">
                    <span>🎉</span>
                    <div>
                      <h4>Parabéns! Você completou este curso!</h4>
                      <p>Todos os conteúdos foram dominados. +50 XP bônus creditados.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="no-lesson-selected">
              <span>📚</span>
              <p>Selecione uma aula na barra lateral para começar a estudar.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CoursePage;
