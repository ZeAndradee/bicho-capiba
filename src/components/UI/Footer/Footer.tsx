import Image from "next/image";
import Link from "next/link";
import { FaInstagram, FaTiktok, FaGithub } from "react-icons/fa";
import styles from "./Footer.module.css";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.container}>
          <div className={styles.logoSection}>
            <Image
              src="/icons/logoCapiba.svg"
              alt="Bicho Capiba"
              width={200}
              height={60}
              className={styles.logo}
            />

            <div className={styles.socialIcons}>
              <a
                href="https://instagram.com/bichocapiba"
                target="_blank"
                aria-label="Instagram do Bicho Capiba"
                rel="noopener noreferrer"
                className={styles.socialIcon}
              >
                <FaInstagram size={24} />
              </a>

              <a
                href="https://tiktok.com/@bichocapiba"
                target="_blank"
                aria-label="TikTok do Bicho Capiba"
                rel="noopener noreferrer"
                className={styles.socialIcon}
              >
                <FaTiktok size={24} />
              </a>

              <a
                href="https://github.com/Samuel-Duque/bicho-capiba"
                target="_blank"
                aria-label="Código do Bicho Capiba no GitHub"
                rel="noopener noreferrer"
                className={styles.socialIcon}
              >
                <FaGithub size={24} />
              </a>
            </div>
          </div>

          <div className={styles.linksSection}>
            <div className={styles.linkColumn}>
              <h3>Adoção</h3>
              <ul>
                <li>
                  <Link href="/adote">Encontrar um Pet</Link>
                </li>
                <li>
                  <Link href="/eventos">Eventos e Castramóvel</Link>
                </li>
              </ul>
            </div>

            <div className={styles.linkColumn}>
              <h3>Para ONGs</h3>
              <ul>
                <li>
                  <Link href="/ong/sobre">Conheça a plataforma</Link>
                </li>
                <li>
                  <Link href="/ong/cadastro">Cadastrar minha ONG</Link>
                </li>
              </ul>
            </div>

            <div className={styles.linkColumn}>
              <h3>Legal</h3>
              <ul>
                <li>
                  <Link href="/legal/privacidade">Política de Privacidade</Link>
                </li>
                <li>
                  <Link href="/legal/termos">Termos de Uso</Link>
                </li>
                <li>
                  <Link href="/legal/cookies">Política de Cookies</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div className={styles.container}>
            <p>
              &copy; {year || 2025} Bicho Capiba. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
