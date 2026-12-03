"use client";

import { IconType } from "react-icons";
import { FaPaw } from "react-icons/fa6";
import {
  GiCat,
  GiDonkey,
  GiRabbit,
  GiRat,
  GiSittingDog,
} from "react-icons/gi";
import styles from "./SpeciesFilter.module.css";

// Silhuetas do mesmo set (game-icons) para todas as espécies ficarem coerentes.
const speciesMeta: Record<string, { label: string; Icon: IconType }> = {
  Gato: { label: "Gatos", Icon: GiCat },
  Cachorro: { label: "Cachorros", Icon: GiSittingDog },
  Coelho: { label: "Coelhos", Icon: GiRabbit },
  Roedor: { label: "Roedores", Icon: GiRat },
  Equino: { label: "Equinos", Icon: GiDonkey },
};

// Ordem de exibição: as espécies mais procuradas primeiro.
const speciesOrder = ["Cachorro", "Gato", "Coelho", "Roedor", "Equino"];

export const getSpeciesMeta = (name: string) =>
  speciesMeta[name] ?? {
    label: name.endsWith("s") ? name : `${name}s`,
    Icon: FaPaw,
  };

interface SpeciesFilterProps {
  species: string[];
  value: string;
  onChange: (value: string) => void;
}

export default function SpeciesFilter({
  species,
  value,
  onChange,
}: SpeciesFilterProps) {
  if (species.length === 0) return null;

  const sorted = [...species].sort((a, b) => {
    const ia = speciesOrder.indexOf(a);
    const ib = speciesOrder.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <div className={styles.row} role="group" aria-label="Filtrar por espécie">
      <button
        type="button"
        className={`${styles.chip} ${!value ? styles.active : ""}`}
        aria-pressed={!value}
        onClick={() => onChange("")}
      >
        <FaPaw
          className={`${styles.icon} ${styles.pawIcon}`}
          aria-hidden="true"
        />
        <span>Todos</span>
      </button>

      {sorted.map((name) => {
        const { label, Icon } = getSpeciesMeta(name);
        const isActive = value === name;

        return (
          <button
            key={name}
            type="button"
            className={`${styles.chip} ${isActive ? styles.active : ""}`}
            aria-pressed={isActive}
            onClick={() => onChange(isActive ? "" : name)}
          >
            <Icon className={styles.icon} aria-hidden="true" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
