import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import styles from "./page.module.css";
import CloseAnimalsFeed from "@/components/Adote/CloseAnimalsFeed/CloseAnimalsFeed";
import CloseAnimalsFeedSkeleton from "@/components/UI/Skeletons/CloseAnimalsFeedSkeleton";

export const metadata: Metadata = {
  title: "Animais para adoção - Bicho Capiba",
  description:
    "Cães, gatos e outros bichos resgatados por ONGs esperando por uma família. Filtre por espécie, idade e distância.",
};

export default function Adotar() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroBlurLeft}>
          <Image
            src="/icons/blurredPaws.svg"
            alt=""
            className={styles.blurredPaws}
            width={100}
            height={100}
          />
        </div>
        <div className={styles.heroContent}>
          <div className={styles.textContainer}>
            <h1 className={styles.heroTitle}>
              Adote um Companheiro <br /> para a Vida
            </h1>
            <p className={styles.heroSubtitle}>
              Cada bicho aqui foi resgatado por uma ONG e espera por um lar
              cheio de amor, carinho e a chance de ser feliz.
            </p>
          </div>
          <Image
            src="/images/AdoptionHeroDog.png"
            alt="Cachorro esperando por adoção"
            className={styles.heroImage}
            width={400}
            height={400}
            priority
          />
        </div>
        <div className={styles.heroBlurRight}>
          <Image
            src="/icons/blurredPaws2.svg"
            alt=""
            className={styles.blurredPaws2}
            width={100}
            height={100}
          />
        </div>
      </section>

      <section className={styles.feedSection}>
        <Suspense fallback={<CloseAnimalsFeedSkeleton />}>
          <CloseAnimalsFeed />
        </Suspense>
      </section>
    </div>
  );
}
