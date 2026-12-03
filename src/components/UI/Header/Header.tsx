"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useState, useRef, useEffect, Suspense } from "react";
import { useAuth } from "@/contexts/AuthContext";
import UserImage from "../UserImage/UserImage";
import RouteProgress from "../RouteProgress/RouteProgress";
import { getEventCity } from "@/data/eventCities";
import {
  User,
  Settings,
  LogOut,
  BarChart3,
} from "lucide-react";
import styles from "./Header.module.css";

const navigationItems = [
  { label: "Início", href: "/" },
  { label: "Adote", href: "/adote" },
  { label: "Eventos", href: "/eventos" },
];

const rightNavigationItems = [
  { label: "Para ONGs", href: "/ong/sobre" },
  { label: "Entrar", href: "/entrar" },
];

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const { user, logout, isLoading, isCheckingSession, isOng } = useAuth();
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuId = "user-menu";
  const headerRef = useRef<HTMLElement>(null);

  const isAuthPage =
    pathname === "/entrar" ||
    pathname === "/cadastro" ||
    pathname === "/ong/cadastro" ||
    pathname === "/cadastro-sucesso";

  const eventCitySlug = pathname.match(/^\/eventos\/([^/]+)$/)?.[1];
  const isOverHeroImage = Boolean(
    eventCitySlug && getEventCity(eventCitySlug)?.heroImage
  );

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsUserDropdownOpen(false);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const toggleUserDropdown = () => {
    setIsUserDropdownOpen(!isUserDropdownOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userDropdownRef.current &&
        !userDropdownRef.current.contains(event.target as Node)
      ) {
        setIsUserDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !userDropdownRef.current) return;
      setIsUserDropdownOpen(false);
      userDropdownRef.current.querySelector<HTMLElement>("button")?.focus();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const displayName = user
    ? (isOng ? user.nome : user.fullName) || ""
    : "";

  const getRightNavItems = () => {
    if (isAuthPage) {
      return [
        { label: "Para ONGs", href: "/ong/sobre" },
        { label: "Início", href: "/" },
      ];
    }

    if (user) {
      const items = [];

      if (isOng) {
        items.push({ label: "Dashboard", href: "/ong/dashboard" });
      } else {
        items.push({ label: "Para ONGs", href: "/ong/sobre" });
      }

      return items;
    }

    // Enquanto a sessão não resolve, não mostra "Entrar" para quem já está logado.
    if (isCheckingSession) {
      return rightNavigationItems.filter((item) => item.href !== "/entrar");
    }

    return rightNavigationItems;
  };

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${
        isOverHeroImage ? styles.transparent : ""
      }`}
    >
      <div className={styles.logo}>
        <Link href={"/"}>
          <Image
            src="/icons/logoCapibaDark.svg"
            alt="Bicho Capiba Logo"
            width={200}
            height={40}
            style={{ textAlign: "left" }}
            priority
          />
        </Link>
      </div>

      {!isAuthPage && (
        <nav className={styles.desktopNav}>
          {navigationItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${
                pathname === item.href ? styles.active : ""
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}

      <nav className={styles.rightNav}>
        {getRightNavItems().map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`${styles.navLink} ${
              pathname === item.href ? styles.active : ""
            }`}
          >
            {item.label}
          </Link>
        ))}
        {user && (
          <div className={styles.userDropdown} ref={userDropdownRef}>
            <UserImage
              src=""
              alt={displayName}
              size="md"
              fallbackText={displayName}
              onClick={toggleUserDropdown}
              className={styles.userImageButton}
              ariaLabel={`Menu da conta de ${displayName}`}
              ariaExpanded={isUserDropdownOpen}
              ariaControls={userMenuId}
            />
            {isUserDropdownOpen && (
              <div className={styles.dropdownMenu} id={userMenuId}>
                <div className={styles.dropdownHeader}>
                  <span className={styles.userName}>{displayName}</span>
                  <span className={styles.userEmail}>{user.email}</span>
                </div>
                <div className={styles.dropdownDivider}></div>
                {isOng && (
                  <Link
                    href="/ong/dashboard"
                    className={styles.dropdownItem}
                    onClick={() => setIsUserDropdownOpen(false)}
                  >
                    <BarChart3 size={16} />
                    <span>Dashboard</span>
                  </Link>
                )}
                {!isOng && (
                  <Link
                    href="/perfil"
                    className={styles.dropdownItem}
                    onClick={() => setIsUserDropdownOpen(false)}
                  >
                    <User size={16} />
                    <span>Perfil</span>
                  </Link>
                )}
                <Link
                  href={isOng ? "/ong/configuracoes" : "/perfil/configuracoes"}
                  className={styles.dropdownItem}
                  onClick={() => setIsUserDropdownOpen(false)}
                >
                  <Settings size={16} />
                  <span>Configurações</span>
                </Link>
                <div className={styles.dropdownDivider}></div>
                <button
                  onClick={handleLogout}
                  className={styles.dropdownLogout}
                  disabled={isLoading}
                >
                  <LogOut size={16} />
                  <span>Sair</span>
                </button>
              </div>
            )}
          </div>
        )}
      </nav>

      <button
        className={styles.hamburger}
        onClick={toggleMenu}
        aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={isMenuOpen}
      >
        <span
          className={`${styles.hamburgerLine} ${isMenuOpen ? styles.open : ""}`}
        ></span>
        <span
          className={`${styles.hamburgerLine} ${isMenuOpen ? styles.open : ""}`}
        ></span>
        <span
          className={`${styles.hamburgerLine} ${isMenuOpen ? styles.open : ""}`}
        ></span>
      </button>

      <div
        className={`${styles.mobileMenu} ${
          isMenuOpen ? styles.mobileMenuOpen : ""
        }`}
      >
        <nav className={styles.mobileNav}>
          {user && (
            <div className={styles.mobileUserSection}>
              <div className={styles.mobileUserInfo}>
                <UserImage
                  src=""
                  alt=""
                  size="lg"
                  fallbackText={displayName}
                  className={styles.mobileUserImage}
                />
                <div className={styles.mobileUserDetails}>
                  <span className={styles.mobileUserName}>{displayName}</span>
                  <span className={styles.mobileUserEmail}>{user.email}</span>
                </div>
              </div>
              <div className={styles.mobileUserDropdown}>
                <Link
                  href={isOng ? "/ong/dashboard" : "/perfil"}
                  className={`${styles.mobileNavLink} ${styles.mobileUserLink}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {isOng ? (
                    <BarChart3 size={16} aria-hidden="true" />
                  ) : (
                    <User size={16} aria-hidden="true" />
                  )}
                  <span>{isOng ? "Dashboard" : "Perfil"}</span>
                </Link>
                <Link
                  href={isOng ? "/ong/configuracoes" : "/perfil/configuracoes"}
                  className={`${styles.mobileNavLink} ${styles.mobileUserLink}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Settings size={16} aria-hidden="true" />
                  <span>Configurações</span>
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className={`${styles.mobileNavLink} ${styles.mobileLogout}`}
                  disabled={isLoading}
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>Sair</span>
                </button>
              </div>
            </div>
          )}
          {!isAuthPage &&
            navigationItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.mobileNavLink} ${
                  pathname === item.href ? styles.active : ""
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          <div className={styles.mobileRightNav}>
            {getRightNavItems().map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.mobileNavLink} ${
                  styles.mobileRightNavLink
                } ${pathname === item.href ? styles.active : ""}`}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      {isMenuOpen && (
        <div className={styles.overlay} onClick={toggleMenu}></div>
      )}

      <Suspense fallback={null}>
        <RouteProgress anchorRef={headerRef} />
      </Suspense>
    </header>
  );
}
