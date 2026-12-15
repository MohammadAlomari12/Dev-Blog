"use client";

import { useEffect, useRef } from "react";
import styles from "./searchbar.module.css";
import visuallyHidden from "./visually-hidden.module.css";

type SearchBarProps = {
  value: string;
  resetKey: number;
  onChange: (value: string) => void;
};

export default function SearchBar({
  value,
  resetKey,
  onChange,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current && inputRef.current.value !== value) {
      inputRef.current.value = value;
    }
  }, [value, resetKey]);

  return (
    <label className={styles.control}>
      <span className={visuallyHidden.visuallyHidden}>
        Search posts by title
      </span>
      <svg
        aria-hidden="true"
        className={styles.icon}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </svg>
      <input
        className={styles.input}
        type="search"
        defaultValue={value}
        ref={inputRef}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search posts by title..."
      />
    </label>
  );
}