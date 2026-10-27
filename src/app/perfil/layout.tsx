import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Meu perfil - Bicho Capiba",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
