"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Button from "@/components/UI/Button/Button";
import Error from "@/components/UI/Error/Error";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useAuth } from "@/contexts/AuthContext";
import { useRedirectIfAuthenticated } from "@/hooks/useRedirectIfAuthenticated";
import { handleApiError, ErrorState } from "@/utils/ErrorHandler";
import { formatUrlParam } from "@/utils/formatters";
import styles from "./page.module.css";

function LoginForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<ErrorState | null>(null);
  const { login, isSubmitting } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  useRedirectIfAuthenticated(redirectTo);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    setError(null);

    try {
      await login(formData);
      if (redirectTo) {
        const url = new URL(redirectTo, window.location.origin);
        url.searchParams.set('redirected', 'true');
        router.push(url.pathname + url.search);
      } else {
        router.push("/");
      }
    } catch (err: unknown) {
      const customErrorMessages = {
        401: "E-mail ou senha estão incorretos.",
      };
      const errorState = handleApiError(err, customErrorMessages);
      setError(errorState);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginCard}>
        <div className={styles.header}>
          <h1>Entrar na sua conta</h1>
          <p>Bem-vindo de volta! Entre para continuar sua jornada de adoção.</p>
        </div>

        <form className={styles.form}>
          <Error error={error} />

          <div className={styles.inputGroup}>
            <label htmlFor="email">E-mail</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="seu@email.com"
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="password">Senha</label>
            <div className={styles.passwordInput}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Digite sua senha"
                required
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                aria-pressed={showPassword}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          <Button
            variant="primary"
            color="orange"
            size="large"
            disabled={isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <div className={styles.footer}>
          <p>
            Ainda não tem uma conta?{" "}
            <Link href={`/cadastro${redirectTo ? `?redirect=${formatUrlParam(redirectTo)}` : ""}`} className={styles.signupLink}>
              Cadastre-se aqui
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
