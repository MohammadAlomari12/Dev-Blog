import type { Author } from "../types";
import styles from "./author-avatar.module.css";

export default function AuthorAvatar({
  author,
  colorIndex,
  size = "default",
}: {
  author: Author | null;
  colorIndex?: number;
  size?: "default" | "large";
}) {
  if (!author) return null;

  const initials = author.name
    .split(" ")
    .map((part) => part[0])
    .join("");
  const color = colorIndex ?? author.id;
  const colorStyles: Record<number, string> = {
    1: styles.purple,
    2: styles.blue,
    3: styles.orange,
    4: styles.green,
  };

  return (
    <span
      className={`${styles.avatar} ${colorStyles[color] ?? ""} ${
        size === "large" ? styles.large : ""
      }`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
