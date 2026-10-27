"use client";

import { FaPaw, FaRotateRight } from "react-icons/fa6";
import styles from "./LoadState.module.css";

interface LoadErrorProps {
  title?: string;
  message?: string;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function LoadError({
  title = "Não conseguimos carregar agora",
  message = "Pode ser a sua conexão ou o nosso servidor demorando para responder. Tente de novo em instantes.",
  onRetry,
  isRetrying = false,
  className = "",
}: LoadErrorProps) {
  return (
    <div className={`${styles.error} ${className}`} role="alert">
      <FaPaw className={styles.icon} aria-hidden="true" />
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.message}>{message}</p>
      <button
        type="button"
        className={styles.retryButton}
        onClick={onRetry}
        disabled={isRetrying}
      >
        <FaRotateRight aria-hidden="true" />
        {isRetrying ? "Tentando…" : "Tentar novamente"}
      </button>
    </div>
  );
}

interface SlowLoadingNoticeProps {
  visible: boolean;
  className?: string;
}

export function SlowLoadingNotice({
  visible,
  className = "",
}: SlowLoadingNoticeProps) {
  return (
    <p className={`${styles.slowNotice} ${className}`} role="status">
      {visible
        ? "Estamos acordando o servidor, isso pode levar até um minuto na primeira visita…"
        : ""}
    </p>
  );
}
