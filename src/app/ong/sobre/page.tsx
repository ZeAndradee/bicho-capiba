import type { Metadata } from "next";
import Image from "next/image";
import Button from "@/components/UI/Button/Button";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import styles from "./page.module.css";

const steps = [
  {
    title: "Cadastre a ONG",
    text: "Crie a conta com endereço e telefone. O endereço aparece no mapa da página de cada animal, e o telefone vira um botão de ligar.",
  },
  {
    title: "Publique os animais",
    text: "Em seis etapas: dados básicos, características, saúde, comportamento, fotos e revisão, com uma prévia de como o card vai aparecer.",
  },
  {
    title: "Receba as solicitações",
    text: "Quem quer adotar responde perguntas sobre moradia, família, outros animais e rotina. Tudo chega organizado no seu painel.",
  },
  {
    title: "Aprove ou recuse",
    text: "Analise cada pedido e responda. Ao recusar, informe o motivo para o adotante entender a decisão.",
  },
];

export const metadata: Metadata = {
  title: "Para ONGs - Bicho Capiba",
  description:
    "Publique os animais da sua ONG, receba solicitações de adoção organizadas e responda cada pedido pelo painel.",
};

export default function OngsSobre() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>Onde ONGs e tutores se encontram</h1>
          <p className={styles.heroSubtitle}>
            Alcance mais tutores, simplifique o processo de adoção e tenha uma
            visão clara do impacto da sua ONG — tudo em uma única plataforma.
          </p>
          <Button
            href="/ong/cadastro"
            variant="primary"
            color="orange"
            size="large"
            icon={<FaArrowRight size={20} />}
            iconPosition="right"
          >
            Comece Agora
          </Button>
        </div>
        <div className={styles.heroImage}>
          <Image
            src="/icons/OngsAbout.svg"
            alt="ONG conectando animais com famílias"
            width={600}
            height={500}
            priority
          />
        </div>
      </section>

      <section className={styles.stepsSection} aria-labelledby="como-funciona">
        <h2 id="como-funciona" className={styles.sectionTitle}>
          Como funciona para a sua ONG
        </h2>
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step.title} className={styles.step}>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepText}>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.closing}>
        <h2 className={styles.closingTitle}>Pronto para mostrar seus animais?</h2>
        <p className={styles.closingText}>
          Cadastre a ONG e publique o primeiro animal hoje mesmo.
        </p>
        <div className={styles.closingActions}>
          <Button
            href="/ong/cadastro"
            variant="primary"
            color="orange"
            size="large"
            icon={<FaArrowRight size={20} />}
            iconPosition="right"
          >
            Cadastrar minha ONG
          </Button>
          <Link href="/adote" className={styles.secondaryLink}>
            Ver como os animais aparecem
          </Link>
        </div>
      </section>
    </div>
  );
}
