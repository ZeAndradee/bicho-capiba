"use client";

import { useState, useEffect } from "react";
import { LuBuilding, LuMapPin } from "react-icons/lu";
import { BsFillTelephoneFill } from "react-icons/bs";
import ImageWithFallback from "@/components/UI/Images/ImageWithFallback";
import AdoptionModal from "@/components/Animal/AdoptionModal/AdoptionModal";
import { useAuth } from "@/contexts/AuthContext";
import { formatPorte, formatUrlParam } from "@/utils/formatters";
import styles from "./AnimalInfo.module.css";

interface Animal {
  id: string;
  nome: string;
  images: string[];
  sexo: "M" | "F";
  idade: string;
  raca: string;
  distancia: string;
  bairroOng: string;
  cidadeOng: string;
  descricao: string;
  historia?: string;
  castrado?: boolean | null;
  statusAnimal?: string;
  especie?: string;
  porte?: string;
  vacinas?: string[];
  sociavelAnimal?: boolean | null;
  sociavelPessoa?: boolean | null;
  necessidadesEspeciais?: string | null;
}

const describeFlag = (
  value: boolean | null | undefined,
  yes: string,
  no: string
) => (value === true ? yes : value === false ? no : "Não informado");

interface Ong {
  nome: string;
  endereco: string;
  telefone: string;
  imagem: string;
}

interface AnimalInfoProps {
  animal: Animal | null;
  ong: Ong | null;
  shouldOpenModal?: boolean;
}

export default function AnimalInfo({
  animal,
  ong,
  shouldOpenModal = false,
}: AnimalInfoProps) {
  const [showFullStory, setShowFullStory] = useState(false);
  const [isAdoptionModalOpen, setIsAdoptionModalOpen] = useState(false);
  const { isOng } = useAuth();

  const isAdopted = animal?.statusAnimal === "Adotado";
  const canAdopt = !isAdopted && !isOng;

  useEffect(() => {
    if (shouldOpenModal && animal && ong && canAdopt) {
      setIsAdoptionModalOpen(true);
    }
  }, [shouldOpenModal, animal, ong, canAdopt]);

  if (!animal || !ong) {
    return null;
  }

  const renderAdoptAction = (variantClass: string) => {
    if (isAdopted) {
      return (
        <p className={`${styles.adoptNotice} ${variantClass}`}>
          {animal.nome} já encontrou um lar!
        </p>
      );
    }

    if (isOng) {
      return (
        <p className={`${styles.adoptNotice} ${variantClass}`}>
          Contas de ONG não podem solicitar adoções.
        </p>
      );
    }

    return (
      <button
        className={`${styles.adoptButton} ${variantClass}`}
        onClick={() => setIsAdoptionModalOpen(true)}
      >
        Quero adotar {animal.sexo === "M" ? "o" : "a"} {animal.nome}
      </button>
    );
  };

  const storyText = animal.historia || animal.descricao;
  const maxLength = 550;
  const shouldTruncate = storyText.length > maxLength;
  const truncatedText = storyText
    .slice(0, maxLength)
    .replace(/\s+\S*$/, "")
    .replace(/[\s.,;:!?-]+$/, "");
  const displayText =
    shouldTruncate && !showFullStory ? `${truncatedText}…` : storyText;

  const isMale = animal.sexo === "M";
  const facts = [
    { label: "Espécie", value: animal.especie },
    { label: "Sexo", value: isMale ? "Macho" : "Fêmea" },
    { label: "Idade", value: animal.idade },
    { label: "Porte", value: formatPorte(animal.porte) },
    { label: "Raça", value: animal.raca },
    {
      label: "Castração",
      value: describeFlag(
        animal.castrado,
        isMale ? "Castrado" : "Castrada",
        isMale ? "Não castrado" : "Não castrada"
      ),
    },
    {
      label: "Com outros animais",
      value: describeFlag(
        animal.sociavelAnimal,
        "Convive bem",
        "Prefere ser o único"
      ),
    },
    {
      label: "Com pessoas",
      value: describeFlag(
        animal.sociavelPessoa,
        "Sociável",
        "Precisa de paciência"
      ),
    },
    {
      label: "Vacinas",
      value: animal.vacinas?.length ? animal.vacinas.join(", ") : "",
    },
    {
      label: "Necessidades especiais",
      value: animal.necessidadesEspeciais ?? "",
    },
  ].filter((fact) => fact.value);

  const phoneDigits = ong.telefone?.replace(/\D/g, "") ?? "";
  const phoneHref = phoneDigits
    ? `tel:+55${phoneDigits.replace(/^55/, "")}`
    : null;

  const encodedAddress = formatUrlParam(ong.endereco);
  const mapUrl = `https://maps.google.com/maps?q=${encodedAddress}&output=embed`;

  return (
    <section className={styles.animalInfo}>
      <div className={styles.container}>
        <div className={styles.leftColumn}>
          <h1 className={styles.title}>Olá, meu nome é {animal.nome}</h1>

          <div className={styles.stats}>
            <div className={styles.statItem}>
              <LuBuilding className={styles.statIcon} aria-hidden="true" />
              <span>{ong.nome}</span>
            </div>
            {animal.distancia && (
              <div className={styles.statItem}>
                <LuMapPin className={styles.statIcon} aria-hidden="true" />
                <span>A {animal.distancia} de você</span>
              </div>
            )}
          </div>

          <section aria-labelledby="sobre-mim">
            <h2 id="sobre-mim" className={styles.factsTitle}>
              Sobre mim
            </h2>
            <dl className={styles.facts}>
              {facts.map((fact) => (
                <div key={fact.label} className={styles.fact}>
                  <dt className={styles.factLabel}>{fact.label}</dt>
                  <dd className={styles.factValue}>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {renderAdoptAction(styles.adoptButtonMobile)}

          <h2 className={styles.historyTitle}>Minha História</h2>
          <div className={styles.historySection}>
            <div className={styles.historyText}>
              {displayText.split("\n").map((paragraph, index) => (
                <p key={index} className={styles.paragraph}>
                  {paragraph}
                </p>
              ))}
            </div>
            {shouldTruncate && (
              <button
                className={styles.showMoreButton}
                onClick={() => setShowFullStory(!showFullStory)}
              >
                {showFullStory ? "Mostrar menos" : "Ver história completa"}
              </button>
            )}
          </div>
        </div>

        <div className={styles.rightColumn}>
          {renderAdoptAction(styles.adoptButtonDesktop)}

          <div className={styles.mapContainer}>
            <iframe
              src={mapUrl}
              title={`Mapa com o endereço da ${ong.nome}`}
              width="100%"
              height="250"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className={styles.map}
            />
          </div>

          <div className={styles.ongInfo}>
            <div className={styles.ongHeader}>
              <div className={styles.ongImageContainer}>
                <ImageWithFallback
                  src={ong.imagem}
                  alt={`Logo da ${ong.nome}`}
                  fill
                  className={styles.ongImage}
                  sizes="80px"
                />
              </div>
              <div className={styles.ongDetails}>
                <h3 className={styles.ongName}>{ong.nome}</h3>
                <p className={styles.ongAddress}>{ong.endereco}</p>
              </div>
              {phoneHref && (
                <a
                  href={phoneHref}
                  className={styles.phoneButton}
                  aria-label={`Ligar para ${ong.nome}`}
                  title={ong.telefone}
                >
                  <BsFillTelephoneFill
                    className={styles.phoneIcon}
                    aria-hidden="true"
                  />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {canAdopt && (
        <AdoptionModal
          isOpen={isAdoptionModalOpen}
          onClose={() => setIsAdoptionModalOpen(false)}
          animal={animal}
        />
      )}
    </section>
  );
}
