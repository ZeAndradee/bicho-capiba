"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Button from "@/components/UI/Button/Button";
import { FaArrowRight } from "react-icons/fa";
import styles from "./page.module.css";

function CadastroSucessoContent() {
  const searchParams = useSearchParams();
  const nomeOng = searchParams.get("nome") || "ONG";
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.textContent}>
          <div className={styles.successImage}>
            <Image
              src="/images/OngSuccess.png"
              alt=""
              width={200}
              height={200}
              priority
            />
          </div>
          <h1 className={styles.title}>{nomeOng}</h1>
          <h2 className={styles.subtitle}>
            Sua ONG foi cadastrada com sucesso!
          </h2>
          <p className={styles.description}>
            Agora que a sua ONG está registrada na nossa plataforma, cadastre
            o primeiro animal para ele aparecer para quem quer adotar.
          </p>
          <div className={styles.actions}>
            <Button
              href="/ong/dashboard"
              variant="outline"
              color="orange"
              size="large"
            >
              Ir para o Painel
            </Button>
            <Button
              href="/ong/animal/criar"
              variant="primary"
              color="orange"
              size="large"
              icon={<FaArrowRight />}
              iconPosition="right"
            >
              Cadastrar animal
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CadastroSucesso() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <CadastroSucessoContent />
    </Suspense>
  );
}
