const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const adminAuth = require("../middlewares/adminAuth");

// ROTA PÚBLICA DE LOGIN DO ADMIN
router.post("/login", adminController.login);

// ROTAS DE ESTATÍSTICAS E AUDITORIA DO ADMIN (PROTEGIDAS)
router.get("/stats", adminAuth, adminController.getStats);

// ROTAS DE CURSOS (PROTEGIDAS)
router.get("/courses", adminAuth, adminController.getCourses);
router.post("/courses", adminAuth, adminController.createCourse);
router.put("/courses/:id", adminAuth, adminController.updateCourse);
router.delete("/courses/:id", adminAuth, adminController.deleteCourse);

// ROTAS DE AULAS POR CURSO (PROTEGIDAS)
router.get("/courses/:id/lessons", adminAuth, adminController.getLessons);
router.post("/courses/:id/lessons", adminAuth, adminController.createLesson);
router.put("/lessons/:id", adminAuth, adminController.updateLesson);
router.delete("/lessons/:id", adminAuth, adminController.deleteLesson);

// ROTAS DE USUÁRIOS/ALUNOS (PROTEGIDAS)
router.get("/users", adminAuth, adminController.getUsers);
router.get("/users/:id", adminAuth, adminController.getUserDetail);
router.put("/users/:id", adminAuth, adminController.updateUser);
router.delete("/users/:id", adminAuth, adminController.deleteUser);

module.exports = router;
