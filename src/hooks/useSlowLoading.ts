import { useEffect, useState } from "react";

// O backend dorme quando fica parado; avisa o usuário se a primeira carga demorar.
export function useSlowLoading(isLoading: boolean, delayMs: number = 5000) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setIsSlow(false);
      return;
    }

    const timer = setTimeout(() => setIsSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [isLoading, delayMs]);

  return isSlow;
}
