import type { Metadata } from "next";
import { fetchAnimalById } from "@/services/Animals/Animal";

interface AnimalLayoutProps {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}

const FALLBACK_TITLE = "Animal para adoção - Bicho Capiba";

// O backend pode demorar para acordar; o título não deve segurar a página.
const withTimeout = <T,>(promise: Promise<T>, ms: number) =>
  Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);

export async function generateMetadata({
  params,
}: AnimalLayoutProps): Promise<Metadata> {
  const { id } = await params;
  const response = await withTimeout(
    fetchAnimalById(id).catch(() => null),
    3000
  );
  const nome: string | undefined = response?.result?.nome;

  if (!nome) return { title: FALLBACK_TITLE };

  return {
    title: `${nome} para adoção - Bicho Capiba`,
    description: `Conheça a história de ${nome} e faça o pedido de adoção pelo Bicho Capiba.`,
  };
}

export default function AnimalLayout({ children }: AnimalLayoutProps) {
  return children;
}
