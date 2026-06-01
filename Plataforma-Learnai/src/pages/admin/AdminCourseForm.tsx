import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  createAdminCourse,
  updateAdminCourse,
  getAdminCourses,
  getAdminLessons,
  createAdminLesson,
  updateAdminLesson,
  deleteAdminLesson,
} from "../../services/adminApi";
import type { Lesson } from "../../types";
import "./AdminCourseForm.css";

/**
 * Formulário Unificado de Cursos e Gestão de Aulas (AdminCourseForm).
 * Trata criação (/new) e edição (/:id) de cursos, além de permitir o gerenciamento completo de aulas sob o curso.
 */
const AdminCourseForm = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = id !== undefined && id !== "new";
  const courseId = isEditMode ? Number(id) : null;

  // Estados do Curso
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Programacao");
  const [iconUrl, setIconUrl] = useState("⚛️");
  const [isFree, setIsFree] = useState(true);

  // Estados das Aulas (Apenas no modo Edição)
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  // Campos do formulário de Aula
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDescription, setLessonDescription] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [lessonOrder, setLessonOrder] = useState(1);
  const [lessonVideoUrl, setLessonVideoUrl] = useState("");
  const [lessonDuration, setLessonDuration] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Carrega os dados do curso e aulas para edição
  const loadCourseData = async () => {
    if (!courseId) return;
    try {
      setLoading(true);
      setError("");

      // Buscar todos os cursos e filtrar pelo ID (ou fazer chamada específica se necessário)
      const allCourses = await getAdminCourses();
      const course = allCourses.find((c) => c.id === courseId);

      if (course) {
        setTitle(course.title);
        setDescription(course.description);
        setCategory(course.category);
        setIconUrl(course.icon_url);
        setIsFree(course.is_free);

        // Buscar aulas deste curso
        const lessonsData = await getAdminLessons(courseId);
        setLessons(lessonsData);
      } else {
        setError("Curso não encontrado no catálogo.");
      }
    } catch (err: any) {
      console.error("Erro ao carregar dados do curso para formulário:", err);
      setError("Falha ao recuperar informações de curso e aulas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEditMode) {
      loadCourseData();
    } else {
      // Limpa formulário para modo Criação
      setTitle("");
      setDescription("");
      setCategory("Programacao");
      setIconUrl("📚");
      setIsFree(true);
      setLessons([]);
    }
  }, [id]);

  // Salva ou cria o curso
  const handleSaveCourse = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const coursePayload = {
      title,
      description,
      category,
      icon_url: iconUrl,
      is_free: isFree,
    };

    try {
      if (isEditMode && courseId) {
        await updateAdminCourse(courseId, coursePayload);
        alert("Curso atualizado com sucesso!");
      } else {
        const response = await createAdminCourse(coursePayload);
        alert("Curso criado com sucesso! Agora você pode adicionar aulas.");
        // Redireciona para o formulário de edição do curso criado para poder gerenciar as aulas
        navigate(`/admin/courses/${response.courseId}`);
      }
    } catch (err: any) {
      console.error("Erro ao salvar curso:", err);
      setError(err.response?.data?.message || "Ocorreu um erro ao salvar o curso.");
    } finally {
      setLoading(false);
    }
  };

  // Abre o formulário de criação de aula
  const handleNewLesson = () => {
    setEditingLesson(null);
    setLessonTitle("");
    setLessonDescription("");
    setLessonContent("");
    setLessonOrder(lessons.length + 1);
    setLessonVideoUrl("https://www.youtube.com/embed/");
    setLessonDuration(300);
    setShowLessonForm(true);
  };

  // Abre o formulário de edição de aula
  const handleEditLesson = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setLessonTitle(lesson.title);
    setLessonDescription(lesson.description);
    setLessonContent(lesson.content_text);
    setLessonOrder(lesson.order_index);
    setLessonVideoUrl(lesson.video_url || "");
    setLessonDuration(lesson.duration_seconds || 0);
    setShowLessonForm(true);
  };

  // Salva ou cria a aula
  const handleSaveLesson = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!courseId) return;

    const lessonPayload = {
      title: lessonTitle,
      description: lessonDescription,
      content_text: lessonContent,
      order_index: Number(lessonOrder),
      video_url: lessonVideoUrl,
      duration_seconds: Number(lessonDuration),
    };

    try {
      if (editingLesson) {
        await updateAdminLesson(editingLesson.id, lessonPayload);
        alert("Aula atualizada com sucesso!");
      } else {
        await createAdminLesson(courseId, lessonPayload);
        alert("Aula inserida com sucesso!");
      }
      setShowLessonForm(false);
      // Recarrega as aulas do curso
      const lessonsData = await getAdminLessons(courseId);
      setLessons(lessonsData);
    } catch (err: any) {
      console.error("Erro ao salvar aula:", err);
      alert(err.response?.data?.message || "Ocorreu um erro ao salvar a aula.");
    }
  };

  // Exclui uma aula
  const handleDeleteLesson = async (lessonId: number, lessonTitle: string) => {
    const confirmed = window.confirm(`Você tem certeza de que deseja excluir a aula "${lessonTitle}"?`);
    if (!confirmed || !courseId) return;

    try {
      await deleteAdminLesson(lessonId);
      alert("Aula excluída com sucesso.");
      // Recarrega as aulas do curso
      const lessonsData = await getAdminLessons(courseId);
      setLessons(lessonsData);
    } catch (err: any) {
      console.error("Erro ao deletar aula:", err);
      alert(err.response?.data?.message || "Ocorreu um erro ao excluir a aula.");
    }
  };

  return (
    <div className="admin-course-form-view fade-in">
      <div className="admin-form-header">
        <Link to="/admin/courses" className="btn-back-link">
          ← Voltar para Cursos
        </Link>
        <h1>{isEditMode ? "Editar Curso" : "Criar Novo Curso"}</h1>
        <p>Preencha os metadados do curso abaixo. As aulas podem ser gerenciadas na seção inferior.</p>
      </div>

      {error && <div className="admin-form-error-banner">⚠️ {error}</div>}

      {/* FORMULÁRIO DO CURSO */}
      <div className="admin-form-card">
        <form onSubmit={handleSaveCourse} className="course-main-form">
          <div className="form-row-grid">
            <div className="admin-form-group">
              <label htmlFor="course-title">Título do Curso</label>
              <input
                id="course-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: React com Hooks Avançados"
                required
                disabled={loading}
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="course-category">Categoria</label>
              <select
                id="course-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                disabled={loading}
              >
                <option value="Programacao">Programação</option>
                <option value="Design">Design</option>
                <option value="IA">Inteligência Artificial (IA)</option>
              </select>
            </div>
          </div>

          <div className="form-row-grid">
            <div className="admin-form-group">
              <label htmlFor="course-icon">Ícone (Emoji)</label>
              <input
                id="course-icon"
                type="text"
                value={iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
                placeholder="Ex: ⚛️, 🐍, 🟢"
                required
                disabled={loading}
              />
            </div>

            <div className="admin-form-group toggle-group">
              <label>Distribuição</label>
              <div className="checkbox-toggle-wrapper">
                <input
                  id="course-is-free"
                  type="checkbox"
                  checked={isFree}
                  onChange={(e) => setIsFree(e.target.checked)}
                  disabled={loading}
                />
                <label htmlFor="course-is-free" className="toggle-label-text">
                  Curso Gratuito na Plataforma
                </label>
              </div>
            </div>
          </div>

          <div className="admin-form-group">
            <label htmlFor="course-desc">Descrição do Curso</label>
            <textarea
              id="course-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva o que o aluno aprenderá nessa trilha..."
              required
              disabled={loading}
            ></textarea>
          </div>

          <div className="form-actions-row">
            <button type="submit" className="admin-btn-save-course" disabled={loading}>
              {loading ? "Salvando..." : "💾 Salvar Curso"}
            </button>
          </div>
        </form>
      </div>

      {/* GESTÃO DE AULAS (Exibida apenas ao EDITAR um curso existente) */}
      {isEditMode && courseId && (
        <section className="admin-lessons-management-section">
          <div className="lessons-section-header">
            <div>
              <h2>Aulas do Curso</h2>
              <p>Adicione, modifique a ordem de estudo e edite o conteúdo textual de cada aula.</p>
            </div>
            <button onClick={handleNewLesson} className="admin-btn-add-lesson">
              ➕ Adicionar Aula
            </button>
          </div>

          {/* FORMULÁRIO DE INSERÇÃO/EDIÇÃO DE AULA (EXIBIDO INLINE / ACCORDION STYLE) */}
          {showLessonForm && (
            <div className="admin-lesson-form-card fade-in">
              <div className="lesson-form-header">
                <h3>{editingLesson ? `Editando Aula: ${editingLesson.title}` : "Nova Aula"}</h3>
                <button onClick={() => setShowLessonForm(false)} className="btn-close-form">
                  Fechar ✖
                </button>
              </div>

              <form onSubmit={handleSaveLesson} className="lesson-inline-form">
                <div className="form-row-grid">
                  <div className="admin-form-group">
                    <label htmlFor="lesson-title">Título da Aula</label>
                    <input
                      id="lesson-title"
                      type="text"
                      value={lessonTitle}
                      onChange={(e) => setLessonTitle(e.target.value)}
                      placeholder="Ex: Introdução ao React Context"
                      required
                    />
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="lesson-order">Ordem da Aula (Index)</label>
                    <input
                      id="lesson-order"
                      type="number"
                      min={1}
                      value={lessonOrder}
                      onChange={(e) => setLessonOrder(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>

                <div className="form-row-grid">
                  <div className="admin-form-group">
                    <label htmlFor="lesson-video">URL Incorporada do Vídeo (YouTube embed)</label>
                    <input
                      id="lesson-video"
                      type="text"
                      value={lessonVideoUrl}
                      onChange={(e) => setLessonVideoUrl(e.target.value)}
                      placeholder="Ex: https://www.youtube.com/embed/VIDEO_ID"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label htmlFor="lesson-duration">Duração (Segundos)</label>
                    <input
                      id="lesson-duration"
                      type="number"
                      min={0}
                      value={lessonDuration}
                      onChange={(e) => setLessonDuration(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label htmlFor="lesson-desc">Resumo da Aula (Descrição Curta)</label>
                  <input
                    id="lesson-desc"
                    type="text"
                    value={lessonDescription}
                    onChange={(e) => setLessonDescription(e.target.value)}
                    placeholder="Resumo de uma linha para a sidebar de aulas..."
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="lesson-content">Leitura Complementar (Conteúdo em Texto)</label>
                  <textarea
                    id="lesson-content"
                    rows={8}
                    value={lessonContent}
                    onChange={(e) => setLessonContent(e.target.value)}
                    placeholder="Escreva a leitura completa da aula aqui. Suporta parágrafos..."
                    required
                  ></textarea>
                </div>

                <div className="lesson-form-actions">
                  <button type="button" onClick={() => setShowLessonForm(false)} className="btn-cancel-lesson">
                    Cancelar
                  </button>
                  <button type="submit" className="btn-save-lesson">
                    {editingLesson ? "💾 Atualizar Aula" : "✔ Adicionar Aula"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TABELA DE AULAS CADASTRADAS */}
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Ordem</th>
                  <th>Título da Aula</th>
                  <th>Duração</th>
                  <th>URL Vídeo</th>
                  <th style={{ textAlign: "right" }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lessons.length > 0 ? (
                  lessons.map((lesson) => (
                    <tr key={lesson.id}>
                      <td className="lesson-order-cell"># {lesson.order_index}</td>
                      <td className="lesson-title-cell">
                        <strong>{lesson.title}</strong>
                        <p>{lesson.description}</p>
                      </td>
                      <td className="lesson-duration-cell">
                        {Math.floor((lesson.duration_seconds || 0) / 60)} min
                      </td>
                      <td className="lesson-video-cell">
                        <span className="video-url-truncate" title={lesson.video_url}>
                          {lesson.video_url || "Sem vídeo"}
                        </span>
                      </td>
                      <td className="lesson-actions-cell">
                        <div className="actions-button-group">
                          <button onClick={() => handleEditLesson(lesson)} className="btn-action-edit">
                            Editar
                          </button>
                          <button
                            onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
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
                    <td colSpan={5} className="table-empty">
                      Este curso ainda não possui aulas cadastradas. Clique em "Adicionar Aula" acima para começar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default AdminCourseForm;
