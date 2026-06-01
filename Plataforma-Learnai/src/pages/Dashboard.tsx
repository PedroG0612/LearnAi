import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/NavBar";
import StatsCard from "../components/StatsCard";
import CourseCard from "../components/CourseCard";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getUserStats, getCourses } from "../services/api";
import type { UserStats, Course } from "../types/index";
import "../styles/dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();
  const userName = user?.name || "Estudante";

  const [stats, setStats] = useState<UserStats | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      // Executa as chamadas em paralelo para otimizar performance de carregamento
      const [statsData, coursesData] = await Promise.all([
        getUserStats(),
        getCourses(),
      ]);

      setStats(statsData);
      setCourses(coursesData);
    } catch (err: any) {
      console.error("Erro ao carregar dados do painel:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível carregar as informações do seu painel de estudos. Tente novamente mais tarde."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();

    // Ouvinte para re-buscar dados caso ocorra alteração em tempo real (ex: aula concluída)
    const handleStatsUpdated = () => {
      loadDashboardData();
    };
    window.addEventListener("stats-updated", handleStatsUpdated);

    return () => {
      window.removeEventListener("stats-updated", handleStatsUpdated);
    };
  }, []);

  // Formata os cards de estatísticas usando dados dinâmicos reais do MySQL
  const statsCards = stats
    ? [
        {
          title: "Cursos Ativos",
          value: stats.active_courses,
          icon: "",
          trend: stats.active_courses > 0 ? stats.active_courses : 0,
          color: "primary" as const,
        },
        {
          title: "Média de Conclusão",
          value: `${stats.avg_completion}%`,
          icon: "",
          trend: Math.round(stats.avg_completion),
          color: "primary" as const,
        },
        {
          title: "Sequência de Dias",
          value: `${stats.streak_days} ${stats.streak_days === 1 ? "dia" : "dias"}`,
          icon: "",
          trend: stats.streak_days,
          color: "primary" as const,
        },
      ]
    : [
        { title: "Cursos Ativos", value: 0, icon: "", trend: 0, color: "primary" as const },
        { title: "Média de Conclusão", value: "0%", icon: "", trend: 0, color: "primary" as const },
        { title: "Sequência de Dias", value: "0 dias", icon: "", trend: 0, color: "primary" as const },
      ];

  return (
    <div className="dashboard fade-in">
      <Sidebar />
      <div className="main-content">
        <Navbar />

        <div className="container mt-4">
          {/* Saudação com o nome dinâmico do usuário */}
          <div className="dashboard-header">
            <h1>Olá, {userName}! 👋</h1>
            <p>Acompanhe seu progresso e continue sua jornada inteligente de estudos com o LearnAI.</p>
          </div>

          {/* Tratamento de Erro Amigável */}
          {error && (
            <div className="alert alert-danger" role="alert" style={{ borderRadius: "12px", padding: "16px", margin: "20px 0" }}>
              <h4>⚠️ Erro na sincronização</h4>
              <p>{error}</p>
              <button onClick={loadDashboardData} className="btn-primary mt-2" style={{ padding: "8px 16px", fontSize: "13px" }}>
                🔄 Tentar Novamente
              </button>
            </div>
          )}

          {loading ? (
            /* ESQUELETO DE CARREGAMENTO (SKELETON LOADER) */
            <div className="dashboard-loading-skeleton">
              <div className="skeleton-grid">
                <div className="skeleton-card header-skeleton"></div>
                <div className="skeleton-card header-skeleton"></div>
                <div className="skeleton-card header-skeleton"></div>
              </div>
              <div className="skeleton-section mt-5">
                <div className="skeleton-title"></div>
                <div className="skeleton-courses-grid">
                  <div className="skeleton-course-card"></div>
                  <div className="skeleton-course-card"></div>
                  <div className="skeleton-course-card"></div>
                </div>
              </div>
            </div>
          ) : (
            /* CONTEÚDO DENTRO DA PROMISE RESOLVIDA */
            <>
              {/* Cards de Estatísticas com dados reais do MySQL */}
              <div className="stats-grid">
                {statsCards.map((stat, index) => (
                  <StatsCard
                    key={index}
                    title={stat.title}
                    value={stat.value}
                    icon={stat.icon}
                    trend={stat.trend}
                    color={stat.color}
                  />
                ))}
              </div>

              {/* Seus Cursos (Catálogo dinâmico com link real para classroom) */}
              <section className="dashboard-section">
                <div className="section-header">
                  <h2>Seus Cursos em Andamento</h2>
                  <Link to="/courses" className="btn-outline">
                    Explorar Todos
                  </Link>
                </div>

                <div className="dashboard-courses-grid">
                  {courses.length > 0 ? (
                    courses.map((course) => (
                      <Link
                        to={`/courses/${course.id}`}
                        key={course.id}
                        style={{ textDecoration: "none", color: "inherit" }}
                        className="dashboard-course-card-link-wrapper"
                      >
                        <CourseCard
                          title={course.title}
                          icon={course.icon_url}
                          isFree={course.is_free}
                          progress={Math.round(course.progress_percentage)}
                        />
                      </Link>
                    ))
                  ) : (
                    <div className="empty-courses-alert" style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px", background: "#fff", borderRadius: "16px", border: "1px dashed #d1d5db" }}>
                      <h3>Nenhum curso matriculado</h3>
                      <p>Escolha um de nossos cursos avançados abaixo e comece a pontuar XP!</p>
                      <Link to="/courses" className="btn-primary mt-3" style={{ display: "inline-block", padding: "10px 20px" }}>
                        Ver Catálogo de Cursos
                      </Link>
                    </div>
                  )}
                </div>
              </section>

              {/* Recomendações e Próximos Passos */}
              <section className="dashboard-section">
                <div className="section-header">
                  <h2>Recomendado para Você</h2>
                </div>

                <div className="recommendations">
                  <div className="recommendation-card">
                    <h3>Tire Dúvidas com IA</h3>
                    <p>Use nosso assistente inteligente para explicar conceitos complexos de forma didática e acelerar suas leituras.</p>
                    <Link to="/ai-chat" className="btn-primary">
                      Ir para IA Chat
                    </Link>
                  </div>

                  <div className="recommendation-card">
                    <h3>Pratique na Sala de Estudos</h3>
                    <p>Resolva quizzes interativos rápidos com IA, acumule pontos e aumente sua sequência de dias estudados.</p>
                    <Link to="/study" className="btn-primary">
                      Estudar Agora
                    </Link>
                  </div>

                  <div className="recommendation-card">
                    <h3>Personalize seu Perfil</h3>
                    <p>Acompanhe seu progresso ao longo do tempo, visualize suas medalhas e acompanhe seu histórico de XP.</p>
                    <Link to="/profile" className="btn-primary">
                      Ir para Perfil
                    </Link>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;