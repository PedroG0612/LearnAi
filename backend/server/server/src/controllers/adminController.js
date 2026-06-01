const db = require("../database/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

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
 * Helper para registrar ações administrativas na tabela de auditoria admin_logs.
 */
const logAdminAction = async (adminId, action, targetType, targetId, description) => {
  try {
    const sql = `
      INSERT INTO admin_logs (admin_id, action, target_type, target_id, description) 
      VALUES (?, ?, ?, ?, ?)
    `;
    await query(sql, [adminId, action, targetType, targetId, description]);
  } catch (error) {
    console.error("Erro ao gravar log administrativo no banco:", error);
  }
};

/**
 * Helper para recalcular a contagem total_lessons na tabela courses.
 */
const refreshCourseLessonCount = async (courseId) => {
  const countSql = "SELECT COUNT(*) AS count FROM lessons WHERE course_id = ?";
  const res = await query(countSql, [courseId]);
  const lessonCount = res[0].count;

  const updateSql = "UPDATE courses SET total_lessons = ? WHERE id = ?";
  await query(updateSql, [lessonCount, courseId]);
};

// =====================================================================
// AUTENTICAÇÃO DO ADMINISTRADOR
// =====================================================================

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "E-mail e senha são obrigatórios." });
    }

    const sql = "SELECT * FROM admins WHERE email = ?";
    const results = await query(sql, [email]);

    if (results.length === 0) {
      return res.status(404).json({ message: "Administrador não encontrado." });
    }

    const admin = results[0];
    const isPasswordValid = await bcrypt.compare(password, admin.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Senha incorreta." });
    }

    // Geração do token contendo claim de role: 'admin'
    const token = jwt.sign(
      {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (error) {
    console.error("Erro no login do admin:", error);
    return res.status(500).json({ message: "Erro interno no servidor.", error: error.message });
  }
};

// =====================================================================
// DASHBOARD STATS
// =====================================================================

exports.getStats = async (req, res) => {
  try {
    const totalUsersSql = "SELECT COUNT(*) AS count FROM users";
    const totalCoursesSql = "SELECT COUNT(*) AS count FROM courses";
    const avgCompletionSql = "SELECT ROUND(COALESCE(AVG(percentage), 0), 2) AS avg FROM user_course_progress";
    const activeUsersSql = `
      SELECT COUNT(*) AS count 
      FROM users 
      WHERE last_study_date >= DATE_SUB(CURRENT_DATE(), INTERVAL 7 DAY)
    `;
    
    // Buscar histórico recente de logs de auditoria
    const logsSql = `
      SELECT l.*, a.name AS admin_name 
      FROM admin_logs l
      JOIN admins a ON a.id = l.admin_id
      ORDER BY l.created_at DESC
      LIMIT 15
    `;

    const [usersRes, coursesRes, avgRes, activeRes, logsRes] = await Promise.all([
      query(totalUsersSql),
      query(totalCoursesSql),
      query(avgCompletionSql),
      query(activeUsersSql),
      query(logsSql)
    ]);

    return res.json({
      total_users: usersRes[0].count,
      total_courses: coursesRes[0].count,
      avg_completion_general: parseFloat(avgRes[0].avg),
      active_users_7_days: activeRes[0].count,
      recent_logs: logsRes
    });
  } catch (error) {
    console.error("Erro ao carregar estatísticas do admin:", error);
    return res.status(500).json({ message: "Erro ao buscar estatísticas do painel.", error: error.message });
  }
};

// =====================================================================
// GERENCIAMENTO DE CURSOS (CRUD)
// =====================================================================

exports.getCourses = async (req, res) => {
  try {
    const sql = `
      SELECT c.*,
             COUNT(DISTINCT CASE WHEN ucp.percentage > 0 THEN ucp.user_id END) AS total_students,
             ROUND(COALESCE(AVG(ucp.percentage), 0), 2) AS avg_progress
      FROM courses c
      LEFT JOIN user_course_progress ucp ON ucp.course_id = c.id
      GROUP BY c.id
      ORDER BY c.id ASC
    `;
    const courses = await query(sql);
    return res.json(courses);
  } catch (error) {
    console.error("Erro ao buscar cursos para o admin:", error);
    return res.status(500).json({ message: "Erro ao listar cursos.", error: error.message });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const { title, description, category, icon_url, is_free } = req.body;
    const adminId = req.admin.id;

    if (!title || !description || !category) {
      return res.status(400).json({ message: "Título, descrição e categoria são obrigatórios." });
    }

    const sql = `
      INSERT INTO courses (title, description, category, icon_url, is_free)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await query(sql, [
      title,
      description,
      category,
      icon_url || "📚",
      is_free === undefined ? true : is_free,
    ]);

    const newId = result.insertId;

    // Gravar log de auditoria
    await logAdminAction(adminId, "CREATE", "course", newId, `Curso criado: "${title}"`);

    return res.status(201).json({ message: "Curso criado com sucesso.", courseId: newId });
  } catch (error) {
    console.error("Erro ao criar curso:", error);
    return res.status(500).json({ message: "Erro ao criar o curso.", error: error.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, description, category, icon_url, is_free } = req.body;
    const adminId = req.admin.id;

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID do curso inválido." });
    }

    const sql = `
      UPDATE courses 
      SET title = ?, description = ?, category = ?, icon_url = ?, is_free = ?
      WHERE id = ?
    `;
    await query(sql, [title, description, category, icon_url, is_free, id]);

    // Gravar log de auditoria
    await logAdminAction(adminId, "UPDATE", "course", id, `Curso atualizado: "${title}"`);

    return res.json({ message: "Curso atualizado com sucesso." });
  } catch (error) {
    console.error("Erro ao atualizar curso:", error);
    return res.status(500).json({ message: "Erro ao atualizar curso.", error: error.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const adminId = req.admin.id;

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID do curso inválido." });
    }

    // Buscar título para registrar no log antes de deletar
    const checkSql = "SELECT title FROM courses WHERE id = ?";
    const courseRes = await query(checkSql, [id]);
    if (courseRes.length === 0) {
      return res.status(404).json({ message: "Curso não encontrado." });
    }
    const courseTitle = courseRes[0].title;

    // Delete CASCADE cuidará de remover todas as aulas e progresso relacionados no MySQL
    const deleteSql = "DELETE FROM courses WHERE id = ?";
    await query(deleteSql, [id]);

    // Gravar log de auditoria
    await logAdminAction(adminId, "DELETE", "course", id, `Curso excluído: "${courseTitle}"`);

    return res.json({ message: "Curso e dependências excluídos com sucesso." });
  } catch (error) {
    console.error("Erro ao excluir curso:", error);
    return res.status(500).json({ message: "Erro ao excluir curso.", error: error.message });
  }
};

// =====================================================================
// GERENCIAMENTO DE AULAS (CRUD)
// =====================================================================

exports.getLessons = async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);

    if (isNaN(courseId)) {
      return res.status(400).json({ message: "ID do curso inválido." });
    }

    const sql = "SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index ASC";
    const lessons = await query(sql, [courseId]);
    return res.json(lessons);
  } catch (error) {
    console.error("Erro ao listar aulas do curso:", error);
    return res.status(500).json({ message: "Erro ao buscar aulas.", error: error.message });
  }
};

exports.createLesson = async (req, res) => {
  try {
    const courseId = parseInt(req.params.id);
    const { title, description, content_text, order_index, video_url, duration_seconds } = req.body;
    const adminId = req.admin.id;

    if (isNaN(courseId)) {
      return res.status(400).json({ message: "ID do curso inválido." });
    }

    if (!title || !description || !content_text) {
      return res.status(400).json({ message: "Título, descrição e conteúdo em texto são obrigatórios." });
    }

    const sql = `
      INSERT INTO lessons (course_id, title, description, content_text, order_index, video_url, duration_seconds)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await query(sql, [
      courseId,
      title,
      description,
      content_text,
      order_index || 1,
      video_url || "",
      duration_seconds || 0,
    ]);

    const newId = result.insertId;

    // Atualizar a quantidade total de aulas do curso
    await refreshCourseLessonCount(courseId);

    // Gravar log de auditoria
    await logAdminAction(adminId, "CREATE", "lesson", newId, `Aula criada: "${title}" no curso ID ${courseId}`);

    return res.status(201).json({ message: "Aula criada com sucesso.", lessonId: newId });
  } catch (error) {
    console.error("Erro ao criar aula:", error);
    return res.status(500).json({ message: "Erro ao criar aula.", error: error.message });
  }
};

exports.updateLesson = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, description, content_text, order_index, video_url, duration_seconds } = req.body;
    const adminId = req.admin.id;

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID da aula inválido." });
    }

    // Buscar a aula para saber o course_id antes de atualizar
    const getLessonSql = "SELECT course_id FROM lessons WHERE id = ?";
    const lessons = await query(getLessonSql, [id]);
    if (lessons.length === 0) {
      return res.status(404).json({ message: "Aula não encontrada." });
    }
    const courseId = lessons[0].course_id;

    const sql = `
      UPDATE lessons 
      SET title = ?, description = ?, content_text = ?, order_index = ?, video_url = ?, duration_seconds = ?
      WHERE id = ?
    `;
    await query(sql, [title, description, content_text, order_index, video_url, duration_seconds, id]);

    // Gravar log de auditoria
    await logAdminAction(adminId, "UPDATE", "lesson", id, `Aula atualizada: "${title}"`);

    return res.json({ message: "Aula atualizada com sucesso." });
  } catch (error) {
    console.error("Erro ao atualizar aula:", error);
    return res.status(500).json({ message: "Erro ao atualizar aula.", error: error.message });
  }
};

exports.deleteLesson = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const adminId = req.admin.id;

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID da aula inválido." });
    }

    // Buscar dados antes da exclusão
    const checkSql = "SELECT title, course_id FROM lessons WHERE id = ?";
    const lessons = await query(checkSql, [id]);
    if (lessons.length === 0) {
      return res.status(404).json({ message: "Aula não encontrada." });
    }
    const { title, course_id } = lessons[0];

    const deleteSql = "DELETE FROM lessons WHERE id = ?";
    await query(deleteSql, [id]);

    // Recalcular contador de aulas do curso
    await refreshCourseLessonCount(course_id);

    // Gravar log de auditoria
    await logAdminAction(adminId, "DELETE", "lesson", id, `Aula excluída: "${title}"`);

    return res.json({ message: "Aula excluída com sucesso." });
  } catch (error) {
    console.error("Erro ao excluir aula:", error);
    return res.status(500).json({ message: "Erro ao excluir aula.", error: error.message });
  }
};

// =====================================================================
// GERENCIAMENTO DE ALUNOS (ESTUDANTES)
// =====================================================================

exports.getUsers = async (req, res) => {
  try {
    const sql = `
      SELECT u.id, u.name, u.email, u.level, u.xp, u.streak_days, u.created_at,
             (SELECT COUNT(*) FROM user_course_progress ucp WHERE ucp.user_id = u.id AND ucp.percentage > 0 AND ucp.percentage < 100) AS active_courses
      FROM users u
      ORDER BY u.id ASC
    `;
    const users = await query(sql);
    return res.json(users);
  } catch (error) {
    console.error("Erro ao listar alunos:", error);
    return res.status(500).json({ message: "Erro ao buscar alunos.", error: error.message });
  }
};

exports.getUserDetail = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID do aluno inválido." });
    }

    // 1. Informações cadastrais
    const userSql = "SELECT id, name, email, level, xp, streak_days, last_study_date, created_at FROM users WHERE id = ?";
    const users = await query(userSql, [id]);
    if (users.length === 0) {
      return res.status(404).json({ message: "Aluno não encontrado." });
    }
    const user = users[0];

    // 2. Progresso do aluno em cada curso
    const progressSql = `
      SELECT c.id AS course_id, c.title, c.icon_url,
             COALESCE(ucp.completed_lessons, 0) AS completed_lessons,
             COALESCE(ucp.total_lessons, 0) AS total_lessons,
             COALESCE(ucp.percentage, 0) AS percentage
      FROM courses c
      LEFT JOIN user_course_progress ucp ON ucp.course_id = c.id AND ucp.user_id = ?
    `;
    const progresses = await query(progressSql, [id]);

    // 3. Histórico de XP recente do aluno
    const xpHistorySql = "SELECT * FROM user_xp_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 15";
    const xpHistory = await query(xpHistorySql, [id]);

    return res.json({
      user,
      progresses,
      xpHistory,
    });
  } catch (error) {
    console.error("Erro ao buscar detalhes do aluno:", error);
    return res.status(500).json({ message: "Erro ao buscar detalhe do aluno.", error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, email, level, xp, streak_days } = req.body;
    const adminId = req.admin.id;

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID do aluno inválido." });
    }

    const sql = `
      UPDATE users 
      SET name = ?, email = ?, level = ?, xp = ?, streak_days = ?
      WHERE id = ?
    `;
    await query(sql, [name, email, level, xp, streak_days, id]);

    // Gravar log de auditoria
    await logAdminAction(adminId, "UPDATE", "user", id, `Perfil do aluno atualizado: ${name}`);

    return res.json({ message: "Perfil do aluno atualizado com sucesso." });
  } catch (error) {
    console.error("Erro ao atualizar aluno:", error);
    return res.status(500).json({ message: "Erro ao atualizar dados do aluno.", error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const adminId = req.admin.id;

    if (isNaN(id)) {
      return res.status(400).json({ message: "ID do aluno inválido." });
    }

    // Buscar nome antes de apagar
    const checkSql = "SELECT name FROM users WHERE id = ?";
    const userRes = await query(checkSql, [id]);
    if (userRes.length === 0) {
      return res.status(404).json({ message: "Aluno não encontrado." });
    }
    const studentName = userRes[0].name;

    const deleteSql = "DELETE FROM users WHERE id = ?";
    await query(deleteSql, [id]);

    // Gravar log de auditoria
    await logAdminAction(adminId, "DELETE", "user", id, `Estudante excluído: "${studentName}"`);

    return res.json({ message: "Aluno excluído com sucesso." });
  } catch (error) {
    console.error("Erro ao excluir aluno:", error);
    return res.status(500).json({ message: "Erro ao excluir aluno.", error: error.message });
  }
};
