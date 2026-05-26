const express = require("express");
const router = express.Router();
const courseController = require("../controllers/courseController");
const auth = require("../middlewares/auth");

// Todos os endpoints de cursos exigem autenticação do usuário logado
router.get("/courses", auth, courseController.listCourses);
router.get("/courses/:id", auth, courseController.getCourseDetails);
router.get("/courses/:id/lessons", auth, courseController.listCourseLessons);
router.post("/courses/:id/lessons/:lessonId/complete", auth, courseController.completeLesson);

module.exports = router;
