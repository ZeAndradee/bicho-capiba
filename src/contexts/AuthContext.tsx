"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { AuthUser, LoginData, SignupData, OngSignupData, login, signup, signupOng, me, logout } from "@/services/Auth/Auth";

interface UserSignupInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

interface AuthContextType {
  user: AuthUser | null;
  /** Checagem inicial da sessão ou alguma ação de auth em andamento. */
  isLoading: boolean;
  /** Só a checagem inicial da sessão (/me). */
  isCheckingSession: boolean;
  /** Login, cadastro ou logout em andamento. */
  isSubmitting: boolean;
  isAuthenticated: boolean;
  isOng: boolean;
  login: (data: LoginData) => Promise<void>;
  signup: (data: UserSignupInput) => Promise<AuthUser>;
  signupOng: (data: OngSignupData) => Promise<AuthUser>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isOng = !!user?.cnpj;

  const checkAuth = async () => {
    try {
      const userData = await me();
      setUser(userData);
    } catch {
      setUser(null);
    } finally {
      setIsCheckingSession(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogin = async (data: LoginData) => {
    setIsSubmitting(true);
    try {
      await login(data);
      const userData = await me();
      setUser(userData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (data: UserSignupInput): Promise<AuthUser> => {
    setIsSubmitting(true);
    try {
      const signupData: SignupData = {
        fullName: `${data.firstName} ${data.lastName}`,
        email: data.email,
        password: data.password,
      };
      const response = await signup(signupData);
      setUser(response.user);
      return response.user;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignupOng = async (data: OngSignupData): Promise<AuthUser> => {
    setIsSubmitting(true);
    try {
      const response = await signupOng(data);
      setUser(response.user);
      return response.user;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setIsSubmitting(true);
    try {
      await logout();
      setUser(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isCheckingSession || isSubmitting,
        isCheckingSession,
        isSubmitting,
        isAuthenticated: !!user,
        isOng,
        login: handleLogin,
        signup: handleSignup,
        signupOng: handleSignupOng,
        logout: handleLogout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};