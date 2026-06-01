const db = require("../database/db");

/**
 * Helper para executar queries no MySQL utilizando Promises.
 * Isso nos permite manter a compatibilidade com a conexão atual e utilizar async/await.
 */
const query = (sql, params) => {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });
};

/**
 * Busca todos os cursos com progresso hardcoded (exemplo).
 * Suporta filtragem por categoria.
 * @param {number} userId - ID do usuário autenticado.
 * @param {string} [category] - Categoria opcional para filtrar os cursos.
 */
const getCourses = async (userId, category = null) => {
  let sql = "SELECT c.*, 0 AS completed_lessons, c.total_lessons, 0 AS progress_percentage FROM courses c";
  const params = [];

  if (category) {
    sql += " WHERE c.category = ?";
    params.push(category);
  }

  sql += " ORDER BY c.id ASC";
  return query(sql, params);
};

/**
 * Busca os detalhes de um curso específico por ID.
 * @param {number} id - ID do curso.
 */
const getCourseById = async (id) => {
  const sql = "SELECT * FROM courses WHERE id = ?";
  const results = await query(sql, [id]);
  return results[0] || null;
};

/**
 * Busca todas as aulas associadas a um curso, incluindo o status de conclusão do usuário.
 * @param {number} courseId - ID do curso.
 * @param {number} userId - ID do usuário.
 */
const getLessonsByCourseId = async (courseId, userId) => {
  const sql = `
    SELECT l.*, 
           CASE WHEN ulp.completed = 1 THEN TRUE ELSE FALSE END AS completed
    FROM lessons l
    LEFT JOIN user_lesson_progress ulp ON ulp.lesson_id = l.id AND ulp.user_id = ?
    WHERE l.course_id = ?
    ORDER BY l.order_index ASC
  `;
  return query(sql, [userId, courseId]);
};

module.exports = {
  getCourses,
  getCourseById,
  getLessonsByCourseId,
  query, // exporta helper caso outros models queiram reutilizar
};
