import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/NavBar";
import CourseCard from "../components/CourseCard";
import { Link } from "react-router-dom";
import { getCourses } from "../services/api";
import type { Course } from "../types/index";
import "../styles/courses.css";

const Courses = () => {
  const [activeFilter, setActiveFilter] = useState("Todos");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filtros em formato Pill solicitados
  const filters = ["Todos", "Programação", "Design", "IA"];

  // Dicionário de mapeamento entre o texto visual (UI) e o ENUM do MySQL no backend
  const categoryMap: Record<string, string | undefined> = {
    "Todos": undefined,
    "Programação": "Programacao",
    "Design": "Design",
    "IA": "IA",
  };

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError("");
      
      const backendCategory = categoryMap[activeFilter];
      const data = await getCourses(backendCategory);
      
      setCourses(data);
    } catch (err: any) {
      console.error("Erro ao buscar cursos:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível carregar os cursos. Verifique sua conexão e tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  // Re-busca cursos sempre que o filtro ativo for alterado
  useEffect(() => {
    loadCourses();
  }, [activeFilter]);

  return (
    <div className="dashboard fade-in">
      <Sidebar />
      <div className="main-content">
        <Navbar />

        <div className="container mt-4">
          <div className="courses-header">
            <h1>Catálogo de Cursos</h1>
            <p>Explore nossas trilhas gamificadas e continue sua jornada inteligente de aprendizado.</p>
          </div>

          {/* Filtros em Pílula (Pill Buttons) */}
          <div className="courses-filter">
            {filters.map((filter) => (
              <button
                key={filter}
                className={`filter-btn ${activeFilter === filter ? "active" : ""}`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Tratamento de Erros */}
          {error && (
            <div className="alert alert-danger" style={{ borderRadius: "12px", padding: "16px", marginBottom: "24px" }}>
              <p>{error}</p>
              <button onClick={loadCourses} className="btn-primary mt-2" style={{ padding: "6px 12px", fontSize: "12px" }}>
                🔄 Tentar carregar novamente
              </button>
            </div>
          )}

          {/* Grid de Cards responsivo */}
          {loading ? (
            /* ESQUELETO DE CARREGAMENTO PARA CURSOS */
            <div className="courses-grid">
              <div className="skeleton-course-card" style={{ height: "240px", background: "#e5e7eb", borderRadius: "20px" }}></div>
              <div className="skeleton-course-card" style={{ height: "240px", background: "#e5e7eb", borderRadius: "20px" }}></div>
              <div className="skeleton-course-card" style={{ height: "240px", background: "#e5e7eb", borderRadius: "20px" }}></div>
              <div className="skeleton-course-card" style={{ height: "240px", background: "#e5e7eb", borderRadius: "20px" }}></div>
            </div>
          ) : (
            <div className="courses-grid">
              {courses.length > 0 ? (
                courses.map((course) => (
                  <Link
                    to={`/courses/${course.id}`}
                    key={course.id}
                    style={{ textDecoration: "none", color: "inherit" }}
                    className="course-card-link-wrapper"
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
                <div 
                  className="no-courses-found" 
                  style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 20px", color: "#6b7280" }}
                >
                  <h3 style={{ marginTop: "12px" }}>Nenhum curso encontrado</h3>
                  <p>Não encontramos cursos cadastrados para a categoria "{activeFilter}" no momento.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Courses;