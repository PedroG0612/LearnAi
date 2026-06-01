export interface User {
  id: number;
  name: string;
  email: string;
  level: number;
  xp: number;
  streak_days: number;
  avatar_url?: string;
  created_at?: string;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  category: 'Programacao' | 'Design' | 'IA' | string;
  icon_url: string;
  is_free: boolean;
  total_lessons: number;
  progress_percentage: number; // Calculado no backend
  completed_lessons: number;
}

export interface Lesson {
  id: number;
  course_id: number;
  title: string;
  description: string;
  video_url: string;
  duration_seconds: number;
  content_text: string;
  order_index: number;
  completed: boolean; // Retornado dinamicamente pelo backend
}

export interface UserStats {
  level: number;
  xp: number;
  streak_days: number;
  active_courses: number;
  avg_completion: number;
}

export interface XpHistoryEntry {
  id: number;
  xp_gained: number;
  reason: string;
  created_at: string;
}

export interface UserProfileResponse {
  user: User;
  xpHistory: XpHistoryEntry[];
  courses: Course[];
}
