import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa6";
import styles from "./AdoptionDonationSections.module.css";

export default function AdoptionDonationSections() {
  return (
    <div className={styles.sectionsContainer}>
      <div className={styles.adoptionSection}>
        <div className={styles.imageContainer}>
          <Image
            src="/images/CatAdoptionCard.png"
            alt="Gato para adoção"
            width={228}
            height={228}
            className={styles.adoptionImage}
          />
        </div>
        <div className={styles.adoptionContent}>
          <h2 className={styles.adoptionTitle}>Adote um pet</h2>
          <p className={styles.adoptionSubtitle}>
            Conheça os animais resgatados pelas ONGs, leia a história de cada
            um e faça o pedido de adoção direto pela plataforma.
          </p>
          <Link href="/adote" className={styles.adoptionButton}>
            Quero adotar
            <FaArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className={styles.donationSection}>
        <div className={styles.donationContent}>
          <h2 className={styles.donationTitle}>Castração perto de você</h2>
          <p className={styles.donationSubtitle}>
            Castração gratuita, vacinação e feiras de adoção na sua cidade. Veja
            onde o Castramóvel vai estar e os próximos eventos.
          </p>
          <Link href="/eventos" className={styles.donationButton}>
            Ver agenda
            <FaArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <div className={styles.imageContainer}>
          <Image
            src="/images/DogDonationCard.png"
            alt="Cachorro"
            width={228}
            height={228}
            className={styles.donationImage}
          />
        </div>
      </div>
    </div>
  );
}
