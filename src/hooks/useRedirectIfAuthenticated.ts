import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

// Tira quem já está logado das páginas de login/cadastro. Decide uma vez,
// quando a checagem da sessão termina, para não brigar com o redirect que a
// própria página faz depois de um login ou cadastro bem-sucedido.
export function useRedirectIfAuthenticated(redirectTo?: string | null) {
  const { user, isOng, isCheckingSession } = useAuth();
  const router = useRouter();
  const decided = useRef(false);

  useEffect(() => {
    if (isCheckingSession || decided.current) return;
    decided.current = true;

    if (user) {
      router.replace(redirectTo || (isOng ? "/ong/dashboard" : "/perfil"));
    }
  }, [isCheckingSession, user, isOng, redirectTo, router]);
}
