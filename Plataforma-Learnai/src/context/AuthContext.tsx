import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

interface User {
  id: string;
  email: string;
  name: string;
  xp: number;
  level: number;
  coursesCompleted: number;
  avatar_url?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateUserXP: (xp: number) => void;
  updateUserProfile: (name: string, avatarUrl?: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Carregar usuário do localStorage ao montar
  useEffect(() => {
    const storedUser = localStorage.getItem("learnai_user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Erro ao carregar usuário:", error);
        localStorage.removeItem("learnai_user");
      }
    }
    setLoading(false);
  }, []);

  const extractUserData = (data: any): User => {
    const payload = data?.user ?? data;

    if (!payload || typeof payload !== "object" || !payload.id) {
      throw new Error("Resposta de autenticação inválida do servidor");
    }

    return {
      id: payload.id,
      email: payload.email,
      name: payload.name,
      xp: payload.xp ?? 0,
      level: payload.level ?? 1,
      coursesCompleted: payload.coursesCompleted ?? 0,
      avatar_url: payload.avatar_url || undefined,
    };
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const rawText = await response.text().catch(() => "");
      let data: any = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      }

      if (!response.ok) {
        const message = data?.message || rawText || "Erro ao fazer login";
        console.error("Login response error:", response.status, rawText);
        throw new Error(message);
      }

      const userData = extractUserData(data ?? {});
      const token = data?.token ?? data?.accessToken;

      setUser(userData);
      localStorage.setItem("learnai_user", JSON.stringify(userData));
      if (token) {
        localStorage.setItem("learnai_token", token);
      }
    } catch (error) {
      console.error("Erro no login:", error);
      throw error;
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const response = await fetch("http://localhost:5000/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });

      const rawText = await response.text().catch(() => "");
      let data: any = null;
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = null;
        }
      }

      if (!response.ok) {
        const message = data?.message || rawText || `Erro ao registrar (${response.status})`;
        console.error("Register response error:", response.status, rawText);
        throw new Error(message);
      }

      const userData = extractUserData(data ?? {});
      const token = data?.token ?? data?.accessToken;

      setUser(userData);
      localStorage.setItem("learnai_user", JSON.stringify(userData));
      if (token) {
        localStorage.setItem("learnai_token", token);
      }
    } catch (error) {
      console.error("Erro no registro:", error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("learnai_user");
    localStorage.removeItem("learnai_token");
  };

  const updateUserXP = (xpGained: number) => {
    if (user) {
      const newXP = user.xp + xpGained;
      const newLevel = Math.floor(newXP / 100) + 1;
      const updatedUser = { ...user, xp: newXP, level: newLevel };
      setUser(updatedUser);
      localStorage.setItem("learnai_user", JSON.stringify(updatedUser));
    }
  };

  const updateUserProfile = (name: string, avatarUrl?: string) => {
    if (user) {
      const updatedUser = { ...user, name, avatar_url: avatarUrl };
      setUser(updatedUser);
      localStorage.setItem("learnai_user", JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUserXP,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
};
