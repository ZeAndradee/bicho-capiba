import { useState, useEffect } from "react";
import {
  FaHeart,
  FaRegHeart,
  FaMars,
  FaVenus,
  FaClock,
  FaMapMarkerAlt,
  FaRuler,
} from "react-icons/fa";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import ImageWithFallback from "../Images/ImageWithFallback";
import { likeAnimal, unlikeAnimal } from "@/services/Animals/Animal";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./AnimalCard.module.css";

interface AnimalCardProps {
  id: string;
  nome: string;
  image: string | null;
  sexo: "M" | "F";
  idade: string;
  raca: { id: number; nome: string; especieId: number };
  distancia: string;
  bairroOng: string;
  cidadeOng: string;
  isFavorite?: boolean;
  onFavoriteClick?: (id: string) => void;
  isPreview?: boolean;
  size?: "default" | "compact";
  especie?: string;
  porte?: string;
}

export default function AnimalCard({
  id,
  nome,
  image,
  sexo,
  idade,

  raca,
  distancia,
  bairroOng,
  cidadeOng,
  isFavorite = false,
  onFavoriteClick,
  isPreview = false,
  size = "default",
  especie,
  porte,
}: AnimalCardProps) {
  const [isImageHovered, setIsImageHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { isOng, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [favoriteError, setFavoriteError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [image]);

  const handleFavoriteClick = async () => {
    if (!isAuthenticated) {
      router.push(`/entrar?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    setFavoriteError(false);
    try {
      if (isFavorite) {
        await unlikeAnimal(id);
      } else {
        await likeAnimal(id);
      }
      onFavoriteClick?.(id);
    } catch (error) {
      console.error("Failed to toggle like:", error);
      setFavoriteError(true);
    }
  };

  const place = [bairroOng, cidadeOng].filter(Boolean).join(", ");
  const subtitle = [especie, raca.nome].filter(Boolean).join(" · ");
  const locationText = [distancia, place].filter(Boolean).join(" • ");

  return (
    <div
      className={`${styles.card} ${
        size === "compact" ? styles.cardCompact : ""
      }`}
    >
      <div
        className={`${styles.imageContainer} ${
          isImageHovered ? styles.imageHovered : ""
        }`}
      >
        {isPreview ? (
          <div
            className={styles.imageLink}
            onMouseEnter={() => setIsImageHovered(true)}
            onMouseLeave={() => setIsImageHovered(false)}
          >
            {imageError || image?.includes("placeholder") ? (
              <ImageWithFallback
                src="/images/placeholder-animal.jpg"
                alt={nome}
                className={styles.image}
                fill
                sizes="(max-height: 200px)"
              />
            ) : (
              <img
                src={image || ""}
                alt={nome}
                className={styles.image}
                onError={() => setImageError(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            )}
          </div>
        ) : (
          <Link
            href={`/adote/${id}`}
            className={styles.imageLink}
            tabIndex={-1}
            aria-hidden="true"
            onMouseEnter={() => setIsImageHovered(true)}
            onMouseLeave={() => setIsImageHovered(false)}
          >
            <ImageWithFallback
              src={image || ""}
              alt={nome}
              className={styles.image}
              fill
              sizes="(max-height: 200px)"
            />
          </Link>
        )}
        {!isOng && (
          <button
            className={`${styles.favoriteButton} ${
              isFavorite ? styles.favoriteButtonLiked : ""
            }`}
            onClick={handleFavoriteClick}
            title={
              isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"
            }
            aria-label={`${
              isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"
            }: ${nome}`}
            aria-pressed={isFavorite}
          >
            {isFavorite ? (
              <FaHeart className={styles.heartFilled} />
            ) : (
              <FaRegHeart className={styles.heart} />
            )}
          </button>
        )}
        {favoriteError && (
          <p className={styles.favoriteError} role="alert">
            Não deu para favoritar. Tente de novo.
          </p>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.nameRow}>
          {isPreview ? (
            <div className={styles.nameLink}>
              <h3 className={styles.name}>{nome}</h3>
            </div>
          ) : (
            <Link href={`/adote/${id}`} className={styles.nameLink}>
              <h3 className={styles.name}>{nome}</h3>
            </Link>
          )}
          <div className={styles.genderLink}>
            <div
              className={styles.genderIcon}
              title={sexo === "M" ? "Macho" : "Fêmea"}
              role="img"
              aria-label={sexo === "M" ? "Macho" : "Fêmea"}
            >
              {sexo === "M" ? <FaMars /> : <FaVenus />}
            </div>
          </div>
        </div>

        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

        <div className={styles.infoRow}>
          <div className={styles.infoItem}>
            <FaClock className={styles.icon} aria-hidden="true" />
            <span className={styles.text}>{idade || "Idade não informada"}</span>
          </div>
          {porte && (
            <div className={styles.infoItem}>
              <FaRuler className={styles.icon} aria-hidden="true" />
              <span className={styles.text}>Porte {porte.toLowerCase()}</span>
            </div>
          )}
        </div>

        {locationText && (
          <div className={styles.locationRow}>
            <div className={styles.infoItem}>
              <FaMapMarkerAlt className={styles.icon} aria-hidden="true" />
              <span className={styles.text}>{locationText}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
