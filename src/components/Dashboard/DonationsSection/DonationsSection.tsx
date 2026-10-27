import { HandHeart } from "lucide-react";
import styles from "./DonationsSection.module.css";

export default function DonationsSection() {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Doações</h2>
        <span className={styles.badge}>Em breve</span>
      </div>

      <div className={styles.comingSoon}>
        <HandHeart
          className={styles.comingSoonIcon}
          size={32}
          aria-hidden="true"
        />
        <p>
          Em breve sua ONG vai poder receber doações direto pelo Bicho Capiba.
          Quando estiver disponível, os valores e doadores aparecem aqui.
        </p>
      </div>
    </section>
  );
}
