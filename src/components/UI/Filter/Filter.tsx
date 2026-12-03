"use client";

import { useState, useRef, useEffect, useId } from "react";
import { FaChevronDown, FaCheck } from "react-icons/fa6";
import styles from "./Filter.module.css";

export interface FilterOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

interface FilterProps {
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  placeholder?: string;
  allLabel?: string;
  label?: string;
  className?: string;
}

export default function Filter({
  value,
  onChange,
  options,
  placeholder = "Selecione...",
  allLabel,
  label,
  className = "",
}: FilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selectedOption = options.find(option => option.value === value);
  const displayText = selectedOption ? selectedOption.label : placeholder;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleOptionClick = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const filterClasses = [
    styles.filter,
    isOpen ? styles.open : '',
    className
  ].filter(Boolean).join(" ");

  return (
    <div className={filterClasses} ref={filterRef}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={isOpen ? listboxId : undefined}
        aria-label={label ? `${label}: ${displayText}` : undefined}
      >
        <div className={styles.triggerContent}>
          {selectedOption?.icon && (
            <span className={styles.triggerIcon} aria-hidden="true">
              {selectedOption.icon}
            </span>
          )}
          <span className={styles.triggerText}>{displayText}</span>
        </div>
        <FaChevronDown className={styles.chevron} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          className={styles.dropdown}
          id={listboxId}
          role="listbox"
          aria-label={label}
        >
          <button
            type="button"
            role="option"
            aria-selected={!value}
            className={`${styles.option} ${!value ? styles.selected : ''}`}
            onClick={() => handleOptionClick('')}
          >
            <span className={styles.optionText}>
              {allLabel ?? placeholder}
            </span>
            {!value && <FaCheck className={styles.checkIcon} aria-hidden="true" />}
          </button>

          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              className={`${styles.option} ${option.value === value ? styles.selected : ''}`}
              onClick={() => handleOptionClick(option.value)}
            >
              <div className={styles.optionContent}>
                {option.icon && (
                  <span className={styles.optionIcon} aria-hidden="true">
                    {option.icon}
                  </span>
                )}
                <span className={styles.optionText}>{option.label}</span>
              </div>
              {option.value === value && (
                <FaCheck className={styles.checkIcon} aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
