import Image from "next/image";
import { FaArrowRight } from "react-icons/fa6";
import Button from "@/components/UI/Button/Button";
import AdoptionDonationSections from "@/components/Home/AdoptionDonationSections";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Encontre seu melhor amigo:{" "}
            <span className={styles.highlight}>adote</span>,{" "}
            <span className={styles.highlight}>ame</span> e seja{" "}
            <span className={styles.highlight}>amado.</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Cães, gatos e outros bichos resgatados pelas ONGs esperam por uma
            família. Cada um tem sua história. Será você a pessoa que eles
            tanto esperam?
          </p>
          <Button
            href="/adote"
            variant="primary"
            color="orange"
            size="large"
            icon={<FaArrowRight size={20} />}
            iconPosition="right"
          >
            Ver animais para adoção
          </Button>
        </div>
        <div className={styles.heroImage}>
          <Image
            src="/images/HeroDog.png"
            alt="Cachorro esperando por adoção"
            width={470}
            height={470}
            priority
          />
        </div>
      </section>
      <AdoptionDonationSections />
    </div>
  );
}
