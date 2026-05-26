import axios from "axios";
import type { Course, Lesson, UserStats, UserProfileResponse } from "../types";

const api = axios.create({
    baseURL: "http://localhost:5000"
});

// Interceptor para injetar o token JWT automaticamente em todas as requisições
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("learnai_token");
    if (token) {
        config.headers.Authorization = token;
    }
    return config;
});

// =====================================================================
// SERVIÇOS DE CURSOS E AULAS
// =====================================================================

/**
 * Busca todos os cursos, opcionalmente filtrados por categoria.
 * @param {string} [category] - Filtro de categoria ('Programacao', 'Design', 'IA')
 */
export const getCourses = async (category?: string): Promise<Course[]> => {
    const response = await api.get<Course[]>("/api/courses", {
        params: category ? { category } : {}
    });
    return response.data;
};

/**
 * Busca os detalhes de um único curso pelo seu ID.
 * @param {number} id - ID do curso.
 */
export const getCourseById = async (id: number): Promise<Course> => {
    const response = await api.get<Course>(`/api/courses/${id}`);
    return response.data;
};

/**
 * Busca todas as aulas de um determinado curso com o progresso do usuário integrado.
 * @param {number} courseId - ID do curso.
 */
export const getCourseLessons = async (courseId: number): Promise<Lesson[]> => {
    const response = await api.get<Lesson[]>(`/api/courses/${courseId}/lessons`);
    return response.data;
};

/**
 * Marca uma determinada aula como concluída, retornando detalhes sobre ganho de XP e streaks.
 * @param {number} courseId - ID do curso.
 * @param {number} lessonId - ID da aula.
 */
export const completeLesson = async (
    courseId: number, 
    lessonId: number
): Promise<{
    message: string;
    alreadyCompleted: boolean;
    courseCompletedBonus: boolean;
    progress: any;
}> => {
    const response = await api.post(`/api/courses/${courseId}/lessons/${lessonId}/complete`);
    return response.data;
};

// =====================================================================
// SERVIÇOS DE USUÁRIO E GAMIFICAÇÃO
// =====================================================================

/**
 * Busca estatísticas de gamificação do usuário logado (Nível, XP, Streak, etc.).
 */
export const getUserStats = async (): Promise<UserStats> => {
    const response = await api.get<UserStats>("/api/user/stats");
    return response.data;
};

/**
 * Busca dados completos do perfil do usuário logado, incluindo progresso nos cursos e logs de XP.
 */
export const getUserProfile = async (): Promise<UserProfileResponse> => {
    const response = await api.get<UserProfileResponse>("/api/user/profile");
    return response.data;
};

/**
 * Atualiza o nome e o avatar do usuário no banco de dados.
 */
export const updateProfile = async (name: string, avatarUrl?: string): Promise<any> => {
    const response = await api.put("/api/user/profile", {
        name,
        avatar_url: avatarUrl
    });
    return response.data;
};

/**
 * Envia um arquivo de avatar para o servidor.
 */
export const uploadAvatar = async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append("avatar", file);
    const response = await api.post("/api/user/avatar", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
    return response.data;
};

export default api;
