"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { notFound, useParams, useSearchParams } from "next/navigation";
import Breadcrumb from "@/components/UI/Breadcrumb/Breadcrumb";
import AnimalHero from "@/components/Animal/AnimalHero/AnimalHero";
import AnimalInfo from "@/components/Animal/AnimalInfo/AnimalInfo";
import AnimalSkeleton from "@/components/UI/Skeletons/AnimalSkeleton/AnimalSkeleton";
import { LoadError, SlowLoadingNotice } from "@/components/UI/LoadState/LoadState";
import { fetchAnimalById } from "@/services/Animals/Animal";
import styles from "./page.module.css";
import { formatAge } from "@/utils/formatters";
import { formatDistance, getDistanceKm } from "@/utils/geo";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useSlowLoading } from "@/hooks/useSlowLoading";

type NamedField = string | { nome: string } | null | undefined;

interface ApiAnimal {
  uuid: string;
  nome: string;
  sexo: "M" | "F";
  porte: string | null;
  cor: NamedField;
  especie: NamedField;
  raca: NamedField;
  dataNascimento: string;
  vacinas?: NamedField[] | string | null;
  castrado: number | null;
  necessidadesEspeciais: string | null;
  historia: string;
  statusAnimal: string;
  sociavelAnimal: number | null;
  sociavelPessoa: number | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  ong: {
    nome: string;
    email: string;
    telefone: string;
    rua: string | null;
    numero: string | null;
    bairro: string | null;
    cidade: string | null;
    estado: string | null;
    complemento: string | null;
    latitude: string | null;
    longitude: string | null;
  };
  fotos: Array<{
    url: string;
  }>;
}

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
  historia: string;
  castrado: boolean | null;
  statusAnimal: string;
  especie: string;
  porte: string;
  vacinas: string[];
  sociavelAnimal: boolean | null;
  sociavelPessoa: boolean | null;
  necessidadesEspeciais: string | null;
}

interface Ong {
  nome: string;
  endereco: string;
  telefone: string;
  imagem: string;
  latitude: string | null;
  longitude: string | null;
}

const formatOngAddress = (ong: ApiAnimal["ong"]): string => {
  const street = [ong.rua, ong.numero].filter(Boolean).join(", ");
  const streetLine = [street, ong.complemento].filter(Boolean).join(" - ");
  const cityLine = [ong.cidade, ong.estado].filter(Boolean).join(" - ");
  const address = [streetLine, ong.bairro, cityLine]
    .filter(Boolean)
    .join(", ");

  return address || "Endereço não disponível";
};

const nameOf = (field: NamedField): string =>
  (typeof field === "string" ? field : field?.nome) ?? "";

const toFlag = (value: number | null | undefined): boolean | null =>
  value === null || value === undefined ? null : value === 1;

const parseVacinas = (vacinas: ApiAnimal["vacinas"]): string[] => {
  if (!vacinas) return [];
  if (typeof vacinas === "string") {
    return vacinas
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return vacinas.map(nameOf).filter(Boolean);
};

const transformApiData = (apiData: ApiAnimal): { animal: Animal; ong: Ong } => {
  const animal: Animal = {
    id: apiData.uuid,
    nome: apiData.nome,
    images:
      apiData.fotos.length > 0
        ? apiData.fotos.map((foto) => foto.url)
        : ["/icons/capibaCrabOrange.svg"],
    sexo: apiData.sexo,
    idade: formatAge(apiData.dataNascimento),
    raca: nameOf(apiData.raca),
    distancia: "",
    bairroOng: apiData.ong.bairro || "Não informado",
    cidadeOng: apiData.ong.cidade || "Não informado",
    descricao: apiData.historia || "Sem descrição disponível",
    historia: apiData.historia || "Sem história disponível",
    castrado: toFlag(apiData.castrado),
    statusAnimal: apiData.statusAnimal,
    especie: nameOf(apiData.especie),
    porte: apiData.porte ?? "",
    vacinas: parseVacinas(apiData.vacinas),
    sociavelAnimal: toFlag(apiData.sociavelAnimal),
    sociavelPessoa: toFlag(apiData.sociavelPessoa),
    necessidadesEspeciais: apiData.necessidadesEspeciais?.trim() || null,
  };

  const ong: Ong = {
    nome: apiData.ong.nome,
    endereco: formatOngAddress(apiData.ong),
    telefone: apiData.ong.telefone,
    imagem: "/icons/capibaCrabOrange.svg",
    latitude: apiData.ong.latitude,
    longitude: apiData.ong.longitude,
  };

  return { animal, ong };
};

export default function AnimalProfile() {
  const params = useParams();
  const searchParams = useSearchParams();
  const animalId = params.id as string;
  const isRedirected = searchParams.get("redirected") === "true";
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [ong, setOng] = useState<Ong | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [isMissing, setIsMissing] = useState(false);
  const { location } = useUserLocation();
  const isSlow = useSlowLoading(loading);

  const animalWithDistance = useMemo(() => {
    if (!animal) return null;
    const distance = formatDistance(
      getDistanceKm(location, ong?.latitude, ong?.longitude)
    );
    return { ...animal, distancia: distance ?? "" };
  }, [animal, ong, location]);

  const loadAnimal = useCallback(async () => {
    setLoading(true);
    setLoadFailed(false);

    try {
      const response = await fetchAnimalById(animalId);
      const { animal: transformedAnimal, ong: transformedOng } =
        transformApiData(response.result);
      setAnimal(transformedAnimal);
      setOng(transformedOng);
    } catch (error) {
      console.error("Error loading animal:", error);
      const response = (
        error as {
          response?: { status?: number; data?: { error?: string } };
        }
      ).response;
      // A API responde 400 "Row not found" para animal inexistente.
      const isMissingAnimal =
        response?.status === 404 ||
        (response?.status === 400 &&
          response.data?.error === "Row not found");
      if (isMissingAnimal) {
        setIsMissing(true);
      } else {
        setLoadFailed(true);
      }
    } finally {
      setLoading(false);
    }
  }, [animalId]);

  useEffect(() => {
    if (animalId) {
      loadAnimal();
    }
  }, [animalId, loadAnimal]);

  if (isMissing) {
    notFound();
  }

  if (loading) {
    return (
      <>
        <SlowLoadingNotice visible={isSlow} className={styles.slowNotice} />
        <AnimalSkeleton />
      </>
    );
  }

  if (loadFailed) {
    return (
      <div className={styles.page}>
        <Breadcrumb
          className={styles.breadcrumb}
          items={[{ label: "Adote", href: "/adote" }, { label: "Animal" }]}
        />
        <LoadError
          title="Não conseguimos carregar este animal"
          onRetry={loadAnimal}
        />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {animal && (
        <Breadcrumb
          className={styles.breadcrumb}
          items={[{ label: "Adote", href: "/adote" }, { label: animal.nome }]}
        />
      )}
      <AnimalHero animal={animalWithDistance} />
      <AnimalInfo
        animal={animalWithDistance}
        ong={ong}
        shouldOpenModal={isRedirected}
      />
    </div>
  );
}
