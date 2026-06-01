const Course = require("../models/Course");
const Progress = require("../models/Progress");

/**
 * Lista todos os cursos cadastrados na plataforma com o respectivo progresso do usuário logado.
 * Aceita filtro opcional por categoria (?category=Programacao)
 */
exports.listCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    const { category } = req.query;

    const courses = await Course.getCourses(userId, category);
    return res.json(courses);
  } catch (error) {
    console.error("Erro ao listar cursos:", error);
    return res.status(500).json({
      message: "Erro ao listar cursos",
      error: error.message,
    });
  }
};

/**
 * Retorna os detalhes de um curso específico por ID.
 */
exports.getCourseDetails = async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    if (isNaN(courseId)) {
      return res.status(400).json({ message: "ID do curso inválido" });
    }

    const course = await Course.getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Curso não encontrado" });
    }

    return res.json(course);
  } catch (error) {
    console.error("Erro ao obter detalhes do curso:", error);
    return res.status(500).json({
      message: "Erro ao obter detalhes do curso",
      error: error.message,
    });
  }
};

/**
 * Lista todas as aulas de um curso específico com a indicação de quais já foram concluídas pelo usuário.
 */
exports.listCourseLessons = async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const userId = req.user.id;

    if (isNaN(courseId)) {
      return res.status(400).json({ message: "ID do curso inválido" });
    }

    // Verifica primeiro se o curso existe
    const course = await Course.getCourseById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Curso não encontrado" });
    }

    const lessons = await Course.getLessonsByCourseId(courseId, userId);
    return res.json(lessons);
  } catch (error) {
    console.error("Erro ao listar aulas do curso:", error);
    return res.status(500).json({
      message: "Erro ao listar aulas do curso",
      error: error.message,
    });
  }
};

/**
 * Marca uma aula como concluída para o usuário logado.
 * Caso o usuário atinja 100% de progresso no curso, ele ganha um bônus especial de +50 XP.
 */
exports.completeLesson = async (req, res) => {
  try {
    const lessonId = parseInt(req.params.lessonId);
    const userId = req.user.id;

    if (isNaN(lessonId)) {
      return res.status(400).json({ message: "ID da aula inválido" });
    }

    const result = await Progress.markLessonCompleted(userId, lessonId);
    
    return res.json({
      message: result.alreadyCompleted ? "Aula já estava concluída!" : "Aula concluída com sucesso! +10 XP",
      alreadyCompleted: result.alreadyCompleted,
      courseCompletedBonus: result.courseCompletedBonus,
      progress: result.progress,
    });
  } catch (error) {
    console.error("Erro ao marcar aula como concluída:", error);
    return res.status(500).json({
      message: "Erro ao marcar aula como concluída",
      error: error.message,
    });
  }
};
