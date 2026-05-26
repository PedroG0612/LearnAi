import axios from "axios";
import type { Course, Lesson, User } from "../types";

// Instância isolada para a API administrativa
const adminApi = axios.create({
  baseURL: "http://localhost:5000",
});

// Interceptor de Requisição: Injeta automaticamente o token exclusivo do admin
adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");
  if (token) {
    config.headers.Authorization = token;
  }
  return config;
});

// Interceptor de Resposta: Trata redirecionamento e limpeza de credenciais expiradas/inválidas
adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 403 || error.response.status === 401)) {
      console.warn("Acesso administrativo expirado ou negado. Redirecionando para login...");
      localStorage.removeItem("adminToken");
      
      // Apenas redireciona se não estivermos na própria página de login para evitar loops de recarga
      if (!window.location.pathname.endsWith("/admin/login")) {
        window.location.href = "/admin/login";
      }
    }
    return Promise.reject(error);
  }
);

// Interface para logs retornados no dashboard
export interface AdminLog {
  id: number;
  admin_id: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | string;
  target_type: 'course' | 'lesson' | 'user' | string;
  target_id: number;
  description: string;
  created_at: string;
  admin_name?: string;
}

// Interface de Estatísticas do Dashboard Admin
export interface AdminDashboardStats {
  total_users: number;
  total_courses: number;
  avg_completion_general: number;
  active_users_7_days: number;
  recent_logs: AdminLog[];
}

// Interface de Cursos no Painel Admin
export interface AdminCourse extends Course {
  description: string;
  total_students: number;
  avg_progress: number;
}

// Interface do detalhe de Aluno no Painel Admin
export interface AdminUserDetailResponse {
  user: User & { last_study_date: string | null; created_at: string };
  progresses: Array<{
    course_id: number;
    title: string;
    icon_url: string;
    completed_lessons: number;
    total_lessons: number;
    percentage: number;
  }>;
  xpHistory: Array<{
    id: number;
    xp_gained: number;
    reason: string;
    created_at: string;
  }>;
}

// =====================================================================
// OPERAÇÕES DE AUTENTICAÇÃO
// =====================================================================

export const adminLogin = async (email: string, password: string): Promise<{ token: string; admin: any }> => {
  const response = await adminApi.post("/api/admin/login", { email, password });
  return response.data;
};

// =====================================================================
// OPERAÇÕES DO DASHBOARD
// =====================================================================

export const getAdminStats = async (): Promise<AdminDashboardStats> => {
  const response = await adminApi.get<AdminDashboardStats>("/api/admin/stats");
  return response.data;
};

// =====================================================================
// OPERAÇÕES DE CURSOS (CRUD)
// =====================================================================

export const getAdminCourses = async (): Promise<AdminCourse[]> => {
  const response = await adminApi.get<AdminCourse[]>("/api/admin/courses");
  return response.data;
};

export const createAdminCourse = async (data: {
  title: string;
  description: string;
  category: string;
  icon_url: string;
  is_free: boolean;
}): Promise<any> => {
  const response = await adminApi.post("/api/admin/courses", data);
  return response.data;
};

export const updateAdminCourse = async (
  id: number,
  data: {
    title: string;
    description: string;
    category: string;
    icon_url: string;
    is_free: boolean;
  }
): Promise<any> => {
  const response = await adminApi.put(`/api/admin/courses/${id}`, data);
  return response.data;
};

export const deleteAdminCourse = async (id: number): Promise<any> => {
  const response = await adminApi.delete(`/api/admin/courses/${id}`);
  return response.data;
};

// =====================================================================
// OPERAÇÕES DE AULAS (CRUD)
// =====================================================================

export const getAdminLessons = async (courseId: number): Promise<Lesson[]> => {
  const response = await adminApi.get<Lesson[]>(`/api/admin/courses/${courseId}/lessons`);
  return response.data;
};

export const createAdminLesson = async (
  courseId: number,
  data: {
    title: string;
    description: string;
    content_text: string;
    order_index: number;
    video_url?: string;
    duration_seconds?: number;
  }
): Promise<any> => {
  const response = await adminApi.post(`/api/admin/courses/${courseId}/lessons`, data);
  return response.data;
};

export const updateAdminLesson = async (
  id: number,
  data: {
    title: string;
    description: string;
    content_text: string;
    order_index: number;
    video_url?: string;
    duration_seconds?: number;
  }
): Promise<any> => {
  const response = await adminApi.put(`/api/admin/lessons/${id}`, data);
  return response.data;
};

export const deleteAdminLesson = async (id: number): Promise<any> => {
  const response = await adminApi.delete(`/api/admin/lessons/${id}`);
  return response.data;
};

// =====================================================================
// OPERAÇÕES DE USUÁRIOS/ALUNOS (CRUD)
// =====================================================================

export const getAdminUsers = async (): Promise<User[]> => {
  const response = await adminApi.get<User[]>("/api/admin/users");
  return response.data;
};

export const getAdminUserDetail = async (id: number): Promise<AdminUserDetailResponse> => {
  const response = await adminApi.get<AdminUserDetailResponse>(`/api/admin/users/${id}`);
  return response.data;
};

export const updateAdminUser = async (
  id: number,
  data: {
    name: string;
    email: string;
    level: number;
    xp: number;
    streak_days: number;
  }
): Promise<any> => {
  const response = await adminApi.put(`/api/admin/users/${id}`, data);
  return response.data;
};

export const deleteAdminUser = async (id: number): Promise<any> => {
  const response = await adminApi.delete(`/api/admin/users/${id}`);
  return response.data;
};

export default adminApi;
