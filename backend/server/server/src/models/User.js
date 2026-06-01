const db = require("../database/db");

/**
 * Helper para executar queries no MySQL utilizando Promises.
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
 * Retorna estatísticas completas de gamificação e aprendizado para o painel do usuário.
 * @param {number} userId - ID do usuário.
 */
const getUserStats = async (userId) => {
  const userSql = "SELECT level, xp, streak_days, name, email, avatar_url FROM users WHERE id = ?";
  const userResult = await query(userSql, [userId]);
  if (userResult.length === 0) return null;
  const user = userResult[0];

  // Cursos ativos: com progresso iniciado (> 0%) mas não finalizados (< 100%)
  const activeCoursesSql = `
    SELECT COUNT(*) AS count 
    FROM user_course_progress 
    WHERE user_id = ? AND percentage > 0 AND percentage < 100
  `;
  const activeRes = await query(activeCoursesSql, [userId]);
  const active_courses = activeRes[0].count;

  // Média de conclusão dos cursos (calculada em tempo real com base em todos os cursos)
  const avgCompletionSql = `
    SELECT ROUND(COALESCE(AVG(percentage), 0), 2) AS avg 
    FROM user_course_progress 
    WHERE user_id = ?
  `;
  const avgRes = await query(avgCompletionSql, [userId]);
  const avg_completion = parseFloat(avgRes[0].avg);

  return {
    level: user.level,
    xp: user.xp,
    streak_days: user.streak_days,
    active_courses,
    avg_completion,
  };
};

/**
 * Atualiza o XP do usuário, registra no histórico e recalcula o nível (1 nível a cada 100 XP).
 * @param {number} userId - ID do usuário.
 * @param {number} xpToAdd - Quantidade de XP a adicionar.
 * @param {string} reason - Motivo do ganho de XP (ex: "Aula concluída").
 */
const updateXP = async (userId, xpToAdd, reason) => {
  // 1. Inserir no histórico de XP
  const historySql = "INSERT INTO user_xp_history (user_id, xp_gained, reason) VALUES (?, ?, ?)";
  await query(historySql, [userId, xpToAdd, reason]);

  // 2. Buscar o XP atual do usuário
  const userSql = "SELECT xp FROM users WHERE id = ?";
  const userRes = await query(userSql, [userId]);
  if (userRes.length === 0) return;

  const currentXp = userRes[0].xp;
  const newXp = currentXp + xpToAdd;
  
  // Regra de nível: Math.floor(xp / 100) + 1
  const newLevel = Math.floor(newXp / 100) + 1;

  // 3. Atualizar XP e Nível na tabela de usuários
  const updateSql = "UPDATE users SET xp = ?, level = ? WHERE id = ?";
  await query(updateSql, [newXp, newLevel, userId]);
};

/**
 * Atualiza a sequência de dias de estudos (Streak).
 * - Se já estudou hoje: não incrementa
 * - Se estudou ontem: incrementa +1
 * - Se estudou antes de ontem: reseta para 1
 * @param {number} userId - ID do usuário.
 */
const updateStreak = async (userId) => {
  const sql = "SELECT last_study_date, streak_days FROM users WHERE id = ?";
  const result = await query(sql, [userId]);
  if (result.length === 0) return;

  const user = result[0];
  const lastStudyDateStr = user.last_study_date;

  // Data atual formatada localmente em YYYY-MM-DD
  const today = new Date();
  
  // Formatador simples para obter ano, mês e dia locais
  const offset = today.getTimezoneOffset();
  const localToday = new Date(today.getTime() - (offset * 60 * 1000));
  const todayStr = localToday.toISOString().split("T")[0];

  if (!lastStudyDateStr) {
    // Primeiro estudo
    const updateSql = "UPDATE users SET streak_days = 1, last_study_date = ? WHERE id = ?";
    await query(updateSql, [todayStr, userId]);
    return;
  }

  // Converter data do último estudo
  const lastStudy = new Date(lastStudyDateStr);

  // Normalizar datas (anos, meses e dias locais) para calcular diferença exata de dias corridos
  const utcToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const utcLast = Date.UTC(lastStudy.getFullYear(), lastStudy.getMonth(), lastStudy.getDate());

  const diffMs = utcToday - utcLast;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    // Já estudou hoje, nada a fazer
    return;
  } else if (diffDays === 1) {
    // Estudou ontem, incrementa streak
    const updateSql = "UPDATE users SET streak_days = streak_days + 1, last_study_date = ? WHERE id = ?";
    await query(updateSql, [todayStr, userId]);
  } else {
    // Passou mais de um dia, reseta para 1
    const updateSql = "UPDATE users SET streak_days = 1, last_study_date = ? WHERE id = ?";
    await query(updateSql, [todayStr, userId]);
  }
};

module.exports = {
  getUserStats,
  updateXP,
  updateStreak,
  query, // exporta helper
};
