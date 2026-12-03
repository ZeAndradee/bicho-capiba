"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { fetchOngAnimals, OngAnimal } from "@/services/Ong/Ong";
import DashboardHeader from "@/components/Dashboard/DashboardHeader/DashboardHeader";
import DashboardStats from "@/components/Dashboard/DashboardStats/DashboardStats";
import AnimalCard from "@/components/UI/AnimalsCard/AnimalCard";
import DonationsSection from "@/components/Dashboard/DonationsSection/DonationsSection";
import AdoptionRequests from "@/components/Dashboard/AdoptionRequests/AdoptionRequests";
import { AdoptionCounts } from "@/services/Adoption/Adoption";
import { RefreshCw } from "lucide-react";
import { LoadError } from "@/components/UI/LoadState/LoadState";
import { formatAge, formatPorte } from "@/utils/formatters";
import styles from "./page.module.css";

export default function Dashboard() {
  const { user, isLoading, isOng } = useAuth();
  const router = useRouter();
  const [animals, setAnimals] = useState<OngAnimal[]>([]);
  const [isLoadingAnimals, setIsLoadingAnimals] = useState(true);
  const [animalsError, setAnimalsError] = useState(false);
  const [filter, setFilter] = useState<string>("todos");
  const [stats, setStats] = useState({
    totalAnimals: 0,
    adoptedAnimals: 0,
    activeAdoptions: 0,
  });

  const loadAnimals = useCallback(async () => {
    try {
      setIsLoadingAnimals(true);
      setAnimalsError(false);
      const data = await fetchOngAnimals();
      const animals = data.result || [];
      setAnimals(animals);
      setStats((prev) => ({
        ...prev,
        totalAnimals: animals.length,
        adoptedAnimals: animals.filter((a) => a.statusAnimal === "Adotado").length,
      }));
    } catch (error) {
      console.error("Error loading animals:", error);
      setAnimalsError(true);
    } finally {
      setIsLoadingAnimals(false);
    }
  }, []);

  const handleCountsChange = useCallback((counts: AdoptionCounts) => {
    setStats((prev) => ({ ...prev, activeAdoptions: counts.pendente }));
  }, []);

  useEffect(() => {
    if (!isLoading && (!user || !isOng)) {
      router.replace(user ? "/perfil" : "/entrar");
    }
  }, [isLoading, user, isOng, router]);

  useEffect(() => {
    if (user && isOng) {
      loadAnimals();
    }
  }, [user, isOng, loadAnimals]);

  const filteredAnimals = animals.filter((animal) => {
    if (filter === "todos") return true;
    return animal.statusAnimal.toLowerCase() === filter.toLowerCase();
  });

  if (isLoading) {
    return <div className={styles.loading}>Carregando...</div>;
  }

  if (!user || !isOng) {
    return null;
  }

  return (
    <div className={styles.dashboard}>
      <DashboardHeader ongName={user.nome || ''} />

      <main className={styles.main}>
        <DashboardStats stats={stats} />

        <AdoptionRequests
          onCountsChange={handleCountsChange}
          onRequestUpdated={loadAnimals}
        />

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Meus Animais</h2>
            <Link href="/ong/animal/criar" className={styles.addAnimalButton}>
              <Plus size={20} />
              Adicionar Animal
            </Link>
          </div>

          <div className={styles.animalsContainer}>
            <div className={styles.filters}>
              <button
                className={`${styles.filterButton} ${
                  filter === "todos" ? styles.active : ""
                }`}
                onClick={() => setFilter("todos")}
              >
                Todos ({animals.length})
              </button>
              <button
                className={`${styles.filterButton} ${
                  filter === "disponivel" ? styles.active : ""
                }`}
                onClick={() => setFilter("disponivel")}
              >
                Disponíveis (
                {animals.filter((a) => a.statusAnimal === "Disponivel").length})
              </button>
              <button
                className={`${styles.filterButton} ${
                  filter === "pendente" ? styles.active : ""
                }`}
                onClick={() => setFilter("pendente")}
              >
                Pendentes (
                {animals.filter((a) => a.statusAnimal === "Pendente").length})
              </button>
              <button
                className={`${styles.filterButton} ${
                  filter === "adotado" ? styles.active : ""
                }`}
                onClick={() => setFilter("adotado")}
              >
                Adotados ({animals.filter((a) => a.statusAnimal === "Adotado").length})
              </button>
            </div>

            {animalsError ? (
              <LoadError
                title="Não conseguimos carregar seus animais"
                onRetry={loadAnimals}
              />
            ) : isLoadingAnimals ? (
              <div className={styles.loading}>
                <RefreshCw className={styles.spinner} size={24} />
                Carregando animais...
              </div>
            ) : filteredAnimals.length === 0 ? (
              <div className={styles.emptyState}>
                {animals.length === 0 ? (
                  <>
                    <p>
                      Sua ONG ainda não cadastrou nenhum animal. Cadastre o
                      primeiro para ele aparecer para quem quer adotar.
                    </p>
                    <Link href="/ong/animal/criar" className={styles.addButton}>
                      Cadastrar primeiro animal
                    </Link>
                  </>
                ) : (
                  <p>Nenhum animal nesta categoria.</p>
                )}
              </div>
            ) : (
              <div className={styles.animalsGrid}>
                {filteredAnimals.map((animal) => (
                  <AnimalCard
                    key={animal.uuid}
                    id={animal.uuid}
                    nome={animal.nome}
                    image={animal.fotos?.[0]?.url || null}
                    sexo={animal.sexo}
                    idade={formatAge(animal.dataNascimento)}
                    raca={{ id: 1, nome: "", especieId: 1 }}
                    porte={formatPorte(animal.porte)}
                    distancia=""
                    bairroOng=""
                    cidadeOng=""
                    isFavorite={animal.isLiked}
                    isPreview={true}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <DonationsSection />
      </main>
    </div>
  );
}
