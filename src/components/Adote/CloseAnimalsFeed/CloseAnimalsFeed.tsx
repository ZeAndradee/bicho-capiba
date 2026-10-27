"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AnimalCard from "@/components/UI/AnimalsCard/AnimalCard";
import { formatAge, formatPorte } from "@/utils/formatters";
import Filter, { FilterOption } from "@/components/UI/Filter/Filter";
import SpeciesFilter from "@/components/Adote/Filters/SpeciesFilter";
import CloseAnimalsFeedSkeleton from "@/components/UI/Skeletons/CloseAnimalsFeedSkeleton";
import AnimalCardSkeleton from "@/components/UI/Skeletons/AnimalCardSkeleton";
import { fetchAnimalFilters, fetchAnimals } from "@/services/Animals/Animal";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { useUserLocation } from "@/hooks/useUserLocation";
import { useSlowLoading } from "@/hooks/useSlowLoading";
import {
  LoadError,
  SlowLoadingNotice,
} from "@/components/UI/LoadState/LoadState";
import { formatDistance, getDistanceKm } from "@/utils/geo";
import {
  FaMars,
  FaVenus,
  FaLocationDot,
  FaRotateLeft,
  FaPaw,
} from "react-icons/fa6";
import { LiaBirthdayCakeSolid } from "react-icons/lia";

import styles from "./CloseAnimalsFeed.module.css";

const FILTER_KEYS = ["especie", "idade", "sexo", "distancia"] as const;
type FilterKey = (typeof FILTER_KEYS)[number];
type Filters = Record<FilterKey, string>;

type NamedField = string | { nome: string } | null | undefined;

interface FeedAnimal {
  uuid: string;
  nome: string;
  sexo: "M" | "F";
  dataNascimento?: string;
  porte?: string;
  raca?: NamedField;
  especie?: NamedField;
  fotos?: Array<{ url: string }>;
  ong?: {
    bairro?: string;
    cidade?: string;
    latitude?: string | null;
    longitude?: string | null;
  };
  isLiked: boolean;
}

const nameOf = (field: NamedField) =>
  (typeof field === "string" ? field : field?.nome) ?? "";

// Faixas em anos completos: [mínimo, máximo).
const ageRanges: Record<string, [number, number]> = {
  filhote: [0, 1],
  jovem: [1, 3],
  adulto: [3, 8],
  idoso: [8, Infinity],
};

const ageOptions: FilterOption[] = [
  {
    value: "filhote",
    label: "Filhote (até 1 ano)",
    icon: <LiaBirthdayCakeSolid />,
  },
  { value: "jovem", label: "Jovem (1 a 3 anos)" },
  { value: "adulto", label: "Adulto (3 a 8 anos)" },
  { value: "idoso", label: "Idoso (8+ anos)" },
];

const genderOptions: FilterOption[] = [
  { value: "M", label: "Macho", icon: <FaMars /> },
  { value: "F", label: "Fêmea", icon: <FaVenus /> },
];

const distanceOptions: FilterOption[] = [
  { value: "5", label: "Até 5km", icon: <FaLocationDot /> },
  { value: "10", label: "Até 10km" },
  { value: "25", label: "Até 25km" },
  { value: "50", label: "Até 50km" },
];

const getAgeInYears = (birthDate?: string) => {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  return (Date.now() - birth.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
};

const CloseAnimalsFeed = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo<Filters>(
    () =>
      Object.fromEntries(
        FILTER_KEYS.map((key) => [key, searchParams.get(key) ?? ""])
      ) as Filters,
    [searchParams]
  );

  const [animals, setAnimals] = useState<FeedAnimal[]>([]);
  const [species, setSpecies] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const isSlow = useSlowLoading(loading);
  const { location } = useUserLocation();
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMoreData, setHasMoreData] = useState(true);

  const loadAnimals = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      try {
        if (page === 1) {
          setLoading(true);
          setLoadError(false);
        } else {
          setLoadingMore(true);
          setLoadMoreError(false);
        }

        const { animals: newAnimals, pagination } = await fetchAnimals(
          page,
          10
        );

        setAnimals((prev) => (reset ? newAnimals : [...prev, ...newAnimals]));
        setHasMoreData(
          pagination?.lastPage
            ? page < pagination.lastPage
            : newAnimals.length > 0
        );
      } catch (error) {
        console.error("Failed to fetch animals:", error);
        if (page === 1) {
          setLoadError(true);
        } else {
          setLoadMoreError(true);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMoreData && !loadMoreError) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [loadingMore, hasMoreData, loadMoreError]);

  const observerRef = useIntersectionObserver({
    onIntersect: handleLoadMore,
    enabled: hasMoreData && animals.length > 0,
  });

  useEffect(() => {
    loadAnimals(1, true);
  }, [loadAnimals]);

  useEffect(() => {
    fetchAnimalFilters()
      .then((data: { especies?: Array<{ nome: string }> }) =>
        setSpecies((data?.especies ?? []).map((especie) => especie.nome))
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (currentPage > 1) {
      loadAnimals(currentPage, false);
    }
  }, [currentPage, loadAnimals]);

  const hasActiveFilters = FILTER_KEYS.some((key) => filters[key] !== "");

  // A API não filtra no servidor: com filtro ativo, carrega todas as páginas
  // para a contagem e os resultados não dependerem do scroll.
  useEffect(() => {
    if (hasActiveFilters && !loading) {
      handleLoadMore();
    }
  }, [hasActiveFilters, loading, handleLoadMore]);

  const handleFavoriteClick = (animalId: string) => {
    setAnimals((prev) =>
      prev.map((animal) =>
        animal.uuid === animalId
          ? { ...animal, isLiked: !animal.isLiked }
          : animal
      )
    );
  };

  const setFilter = (key: FilterKey, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  const resetFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const visibleAnimals = useMemo(() => {
    const range = ageRanges[filters.idade];

    return animals
      .map((animal) => ({
        ...animal,
        distanceKm: getDistanceKm(
          location,
          animal.ong?.latitude,
          animal.ong?.longitude
        ),
      }))
      .filter((animal) => {
        if (filters.especie && nameOf(animal.especie) !== filters.especie)
          return false;
        if (filters.sexo && animal.sexo !== filters.sexo) return false;
        if (range) {
          const years = getAgeInYears(animal.dataNascimento);
          if (years === null || years < range[0] || years >= range[1])
            return false;
        }
        if (
          filters.distancia &&
          (animal.distanceKm === null ||
            animal.distanceKm > Number(filters.distancia))
        )
          return false;
        return true;
      })
      .sort((a, b) => {
        if (a.distanceKm === null) return b.distanceKm === null ? 0 : 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
  }, [animals, filters, location]);

  const title = location
    ? "Conheça os animais perto de você"
    : "Conheça os animais para adoção";

  const header = (
    <div className={styles.header}>
      <div className={styles.titleGroup}>
        <h2>{title}</h2>
        {location && (
          <p className={styles.sortNote}>
            Os mais perto de você aparecem primeiro.
          </p>
        )}
      </div>

      <div className={styles.toolbar}>
        <SpeciesFilter
          species={species}
          value={filters.especie}
          onChange={(value) => setFilter("especie", value)}
        />

        <div className={styles.filters}>
          <Filter
            label="Idade"
            value={filters.idade}
            onChange={(value) => setFilter("idade", value)}
            options={ageOptions}
            placeholder="Idade"
            allLabel="Todas as idades"
          />

          <Filter
            label="Sexo"
            value={filters.sexo}
            onChange={(value) => setFilter("sexo", value)}
            options={genderOptions}
            placeholder="Sexo"
            allLabel="Macho e fêmea"
          />

          {location && (
            <Filter
              label="Distância"
              value={filters.distancia}
              onChange={(value) => setFilter("distancia", value)}
              options={distanceOptions}
              placeholder="Distância"
              allLabel="Qualquer distância"
            />
          )}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className={styles.container}>
        {header}
        <SlowLoadingNotice visible={isSlow} />
        <CloseAnimalsFeedSkeleton />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.container}>
        {header}
        <LoadError
          title="Não conseguimos carregar os animais"
          onRetry={() => loadAnimals(1, true)}
        />
      </div>
    );
  }

  const isSearchingAll = hasActiveFilters && (hasMoreData || loadingMore);

  return (
    <div className={styles.container}>
      {header}

      <div className={styles.resultsRow}>
        <span className={styles.resultsCount} role="status">
          {isSearchingAll
            ? "Buscando em todos os animais…"
            : `${visibleAnimals.length} ${
                visibleAnimals.length === 1
                  ? "animal encontrado"
                  : "animais encontrados"
              }${hasActiveFilters ? " com esses filtros" : ""}`}
        </span>
        {hasActiveFilters && (
          <button className={styles.resetButton} onClick={resetFilters}>
            <FaRotateLeft aria-hidden="true" />
            Limpar filtros
          </button>
        )}
      </div>

      {visibleAnimals.length === 0 && !isSearchingAll ? (
        <div className={styles.noResults}>
          <FaPaw className={styles.noResultsIcon} aria-hidden="true" />
          <h3>Nenhum animal encontrado</h3>
          {hasActiveFilters ? (
            <>
              <p>Não foram encontrados animais com os filtros selecionados.</p>
              <button className={styles.resetButton} onClick={resetFilters}>
                <FaRotateLeft aria-hidden="true" />
                Limpar filtros
              </button>
            </>
          ) : (
            <p>
              Nenhuma ONG cadastrou animais para adoção ainda. Volte em breve!
            </p>
          )}
        </div>
      ) : (
        <div className={styles.feed}>
          {visibleAnimals.map((animal) => (
            <AnimalCard
              key={animal.uuid}
              id={animal.uuid}
              nome={animal.nome || "Nome animal"}
              image={animal.fotos?.[0]?.url || null}
              sexo={animal.sexo}
              idade={
                animal.dataNascimento ? formatAge(animal.dataNascimento) : ""
              }
              raca={{
                id: 0,
                nome: nameOf(animal.raca) || "Sem raça definida",
                especieId: 0,
              }}
              especie={nameOf(animal.especie)}
              porte={formatPorte(animal.porte)}
              distancia={formatDistance(animal.distanceKm) ?? ""}
              bairroOng={animal.ong?.bairro || ""}
              cidadeOng={animal.ong?.cidade || ""}
              isFavorite={animal.isLiked}
              onFavoriteClick={handleFavoriteClick}
              size="compact"
            />
          ))}
          {loadingMore && (
            <>
              <AnimalCardSkeleton />
              <AnimalCardSkeleton />
              <AnimalCardSkeleton />
            </>
          )}
        </div>
      )}

      {loadMoreError && (
        <div className={styles.loadMoreError} role="alert">
          <p>Não conseguimos carregar mais animais.</p>
          <button
            className={styles.resetButton}
            onClick={() => loadAnimals(currentPage, false)}
          >
            <FaRotateLeft aria-hidden="true" />
            Tentar novamente
          </button>
        </div>
      )}

      <div ref={observerRef} className={styles.observer} />
    </div>
  );
};

export default CloseAnimalsFeed;
