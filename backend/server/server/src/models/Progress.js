const { query } = require("./Course");
const User = require("./User");

/**
 * Busca o progresso de um curso específico para o usuário a partir da View de progresso.
 * @param {number} userId - ID do usuário.
 * @param {number} courseId - ID do curso.
 */
const getUserCourseProgress = async (userId, courseId) => {
  const sql = "SELECT * FROM user_course_progress WHERE user_id = ? AND course_id = ?";
  const results = await query(sql, [userId, courseId]);
  
  if (results.length > 0) {
    return {
      completed_lessons: results[0].completed_lessons,
      total_lessons: results[0].total_lessons,
      percentage: parseFloat(results[0].percentage),
    };
  }
  
  return { completed_lessons: 0, total_lessons: 0, percentage: 0 };
};

/**
 * Retorna se o usuário já concluiu uma aula específica.
 * @param {number} userId - ID do usuário.
 * @param {number} lessonId - ID da aula.
 */
const getLessonProgress = async (userId, lessonId) => {
  const sql = "SELECT * FROM user_lesson_progress WHERE user_id = ? AND lesson_id = ?";
  const results = await query(sql, [userId, lessonId]);
  
  if (results.length > 0) {
    return {
      id: results[0].id,
      user_id: results[0].user_id,
      lesson_id: results[0].lesson_id,
      watched_seconds: results[0].watched_seconds,
      completed: results[0].completed === 1 || results[0].completed === true,
      completed_at: results[0].completed_at,
    };
  }
  
  return null;
};

/**
 * Marca uma aula como concluída, adicionando XP, atualizando a streak e aplicando bônus caso o curso seja concluído.
 * @param {number} userId - ID do usuário.
 * @param {number} lessonId - ID da aula.
 */
const markLessonCompleted = async (userId, lessonId) => {
  // 1. Buscar a aula e o curso associados para informações de XP e auditoria
  const lessonSql = `
    SELECT l.*, c.title AS course_title, c.total_lessons 
    FROM lessons l
    JOIN courses c ON c.id = l.course_id
    WHERE l.id = ?
  `;
  const lessons = await query(lessonSql, [lessonId]);
  if (lessons.length === 0) {
    throw new Error("Aula não encontrada");
  }
  const lesson = lessons[0];
  const courseId = lesson.course_id;

  // 2. Verificar se a aula já foi concluída anteriormente
  const currentProgress = await getLessonProgress(userId, lessonId);
  if (currentProgress && currentProgress.completed) {
    // Se já estiver completa, apenas retorna o status de sucesso sem re-premiar XP ou alterar a streak
    return {
      alreadyCompleted: true,
      courseCompletedBonus: false,
      progress: currentProgress,
    };
  }

  // 3. Registrar ou atualizar a conclusão da aula no banco de dados
  const upsertSql = `
    INSERT INTO user_lesson_progress (user_id, lesson_id, completed, completed_at)
    VALUES (?, ?, TRUE, NOW())
    ON DUPLICATE KEY UPDATE completed = TRUE, completed_at = NOW()
  `;
  await query(upsertSql, [userId, lessonId]);

  // 4. Premiar o usuário com +10 XP padrão por aula concluída
  await User.updateXP(userId, 10, `Aula concluída: ${lesson.title}`);

  // 5. Atualizar a sequência de estudos (streak)
  await User.updateStreak(userId);

  // 6. Verificar se o curso atingiu 100% de conclusão
  const courseProgress = await getUserCourseProgress(userId, courseId);
  let courseCompletedBonus = false;

  if (courseProgress.percentage >= 100) {
    // Para evitar premiar múltiplas vezes em caso de manipulação de progresso,
    // verifica se o bônus de conclusão já foi registrado no histórico de XP
    const bonusReason = `Curso concluído: ${lesson.course_title}`;
    const checkBonusSql = "SELECT * FROM user_xp_history WHERE user_id = ? AND reason = ?";
    const bonusHistory = await query(checkBonusSql, [userId, bonusReason]);

    if (bonusHistory.length === 0) {
      // Adiciona o bônus especial de +50 XP
      await User.updateXP(userId, 50, bonusReason);
      courseCompletedBonus = true;
    }
  }

  // Buscar progresso atualizado para retornar
  const updatedProgress = await getLessonProgress(userId, lessonId);

  return {
    alreadyCompleted: false,
    courseCompletedBonus,
    progress: updatedProgress,
  };
};

module.exports = {
  getUserCourseProgress,
  getLessonProgress,
  markLessonCompleted,
};
