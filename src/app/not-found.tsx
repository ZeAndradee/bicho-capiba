import type { Metadata } from "next";
import Image from "next/image";
import Button from "@/components/UI/Button/Button";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Página não encontrada - Bicho Capiba",
};

export default function NotFound() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.imageContainer}>
          <Image
            src="/images/404Cat.png"
            alt="Gato astronauta perdido no espaço"
            width={400}
            height={400}
            priority
          />
        </div>
        <div className={styles.textContent}>
          <h1 className={styles.title}>404</h1>
          <h2 className={styles.subtitle}>Página não encontrada</h2>
          <p className={styles.description}>
            Ops! A página que você procura não existe. <br /> <br /> Esse
            gatinho não pode ser encontrado, mas outros bichos estão esperando
            por você.
          </p>
          <div className={styles.actions}>
            <Button href="/adote" variant="primary" color="orange" size="large">
              Ver animais para adoção
            </Button>
            <Button href="/" variant="outline" color="orange" size="large">
              Voltar ao Início
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
