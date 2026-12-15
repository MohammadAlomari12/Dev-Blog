import type { ReactNode } from "react";
import styles from "./async-state.module.css";

export function LoadingState({ children }: { children: ReactNode }) {
  return (
    <p className={styles.status} role="status">
      {children}
    </p>
  );
}

export function ErrorState({
  heading,
  message,
  action,
}: {
  heading?: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <section className={styles.status} role="alert">
      {heading && <h1>{heading}</h1>}
      <p>{message}</p>
      {action}
    </section>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className={styles.empty}>{children}</p>;
}
