import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAdminCourses, deleteAdminCourse } from "../../services/adminApi";
import type { AdminCourse } from "../../services/adminApi";
import "./AdminCourses.css";

/**
 * Tela de Listagem e Gestão de Cursos (AdminCourses).
 * Exibe estatísticas de cada curso e permite ações de redirecionamento para criação/edição e exclusão.
 */
const AdminCourses = () => {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCourses = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getAdminCourses();
      setCourses(data);
    } catch (err: any) {
      console.error("Erro ao carregar cursos adm:", err);
      setError(
        err.response?.data?.message || 
        "Não foi possível recuperar os cursos do banco de dados."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleDelete = async (courseId: number, title: string) => {
    const confirmed = window.confirm(
      `ATENÇÃO: Você tem certeza absoluta de que deseja excluir o curso "${title}"?\n` +
      `Isso removerá PERMANENTEMENTE todas as aulas e registros de progresso de todos os alunos associados.`
    );

    if (!confirmed) return;

    try {
      await deleteAdminCourse(courseId);
      alert(`Curso "${title}" excluído com sucesso.`);
      loadCourses(); // Recarrega a tabela
    } catch (err: any) {
      console.error("Erro ao deletar curso:", err);
      alert(
        err.response?.data?.message || 
        "Ocorreu um erro ao excluir o curso. Tente novamente."
      );
    }
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-spinner"></div>
        <p>Buscando catálogo de cursos...</p>
      </div>
    );
  }

  return (
    <div className="admin-courses-view fade-in">
      <div className="admin-view-header-row">
        <div className="admin-view-header">
          <h1>Gerenciamento de Cursos</h1>
          <p>Crie novas trilhas de estudos, edite metadados ou exclua cursos inteiros.</p>
        </div>
        <Link to="/admin/courses/new" className="admin-btn-primary">
          ➕ Novo Curso
        </Link>
      </div>

      {error && (
        <div className="admin-error-banner" style={{ marginBottom: "20px" }}>
          <span>⚠️ {error}</span>
          <button onClick={loadCourses} className="admin-btn-retry">Recarregar</button>
        </div>
      )}

      {/* Tabela de Cursos */}
      <div className="admin-table-container">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ícone</th>
                <th>Título</th>
                <th>Categoria</th>
                <th>Aulas</th>
                <th>Alunos Matriculados</th>
                <th>Progresso Médio</th>
                <th>Gratuito</th>
                <th style={{ textAlign: "right" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {courses.length > 0 ? (
                courses.map((course) => (
                  <tr key={course.id}>
                    <td className="course-table-icon">{course.icon_url}</td>
                    <td className="course-table-title">{course.title}</td>
                    <td>
                      <span className={`category-badge category-${course.category.toLowerCase()}`}>
                        {course.category}
                      </span>
                    </td>
                    <td className="course-table-lessons">{course.total_lessons}</td>
                    <td className="course-table-students">{course.total_students}</td>
                    <td className="course-table-progress">
                      <div className="progress-bar-cell">
                        <span>{Math.round(course.avg_progress)}%</span>
                        <div className="progress-bar-tiny">
                          <div 
                            className="progress-bar-tiny-fill"
                            style={{ width: `${course.avg_progress}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`free-badge ${course.is_free ? "free" : "paid"}`}>
                        {course.is_free ? "Sim" : "Não"}
                      </span>
                    </td>
                    <td className="course-table-actions">
                      <div className="actions-button-group">
                        <Link to={`/admin/courses/${course.id}`} className="btn-action-edit">
                          Editar / Aulas
                        </Link>
                        <button
                          onClick={() => handleDelete(course.id, course.title)}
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
                    Nenhum curso cadastrado no catálogo. Clique em "Novo Curso" para começar.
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

export default AdminCourses;
