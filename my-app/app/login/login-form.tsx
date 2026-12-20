"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getApiErrorMessage, readApiJson } from "../lib/client-api";
import buttonStyles from "../shared/button.module.css";
import styles from "../shared/auth-form.module.css";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    if (!username || !password) {
      setError("Enter a username and password.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!response.ok) {
        const payload = await readApiJson(response);
        throw new Error(getApiErrorMessage(payload, response.status));
      }
      if (response.status !== 204) {
        throw new Error("The login endpoint returned an unexpected response.");
      }

      router.push("/posts");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Sign in failed. Check your username and password and try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={styles.card} aria-labelledby="login-title">
      <p className={styles.eyebrow}>Welcome back</p>
      <h1 className={styles.title} id="login-title">Sign in to Dev Blog</h1>
      <p className={styles.description}>
        Sign in to continue to the developer community.
      </p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          Username
          <input
            autoComplete="username"
            name="username"
            required
            maxLength={32}
          />
        </label>
        <label className={styles.field}>
          Password
          <input
            autoComplete="current-password"
            name="password"
            type="password"
            required
          />
        </label>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button
          className={`${buttonStyles.button} ${styles.submit}`}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className={styles.switch}>
        Don’t have an account? <Link href="/signup">Sign up</Link>
      </p>
    </section>
  );
}
