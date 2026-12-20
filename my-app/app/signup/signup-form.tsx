"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { getApiErrorMessage, readApiJson } from "../lib/client-api";
import buttonStyles from "../shared/button.module.css";
import styles from "../shared/auth-form.module.css";

export default function SignupForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    if (!form.reportValidity()) {
      return;
    }

    const formData = new FormData(form);
    const username = String(formData.get("username") ?? "").trim();
    const name = String(formData.get("displayName") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const role = formData.get("role");
    if (
      !username ||
      !name ||
      !password ||
      (role !== "user" && role !== "author")
    ) {
      setError("Enter your details and choose an account type.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, name, role }),
      });
      if (!response.ok) {
        const payload = await readApiJson(response);
        throw new Error(getApiErrorMessage(payload, response.status));
      }

      setSuccess(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not submit your registration.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={styles.card} aria-labelledby="signup-title">
      <p className={styles.eyebrow}>Join the community</p>
      <h1 className={styles.title} id="signup-title">Create your account</h1>
      <p className={styles.description}>
        Choose how you’d like to take part in Dev Blog.
      </p>
      {success ? (
        <>
          <p className={styles.success} role="status">
            Your registration was sent to the backend for approval.
          </p>
          <p className={styles.switch}>
            Already have an approved account? <Link href="/login">Sign in</Link>
          </p>
        </>
      ) : (
        <>
          <p className={styles.notice}>
            Registration is sent to the backend. Your account type and approval
            are determined by the backend.
          </p>
          <form className={styles.form} onSubmit={handleSubmit}>
            <label className={styles.field}>
              Account type
              <select name="role" defaultValue="user" required>
                <option value="user">Normal user</option>
                <option value="author">Author</option>
              </select>
            </label>
            <label className={styles.field}>
              Username
              <input
                autoComplete="username"
                name="username"
                required
                minLength={3}
                maxLength={30}
                pattern="[A-Za-z0-9_]+"
                title="Use 3–30 letters, numbers, or underscores."
              />
            </label>
            <label className={styles.field}>
              Display name
              <input
                autoComplete="name"
                name="displayName"
                required
                maxLength={100}
              />
            </label>
            <label className={styles.field}>
              Password
              <input
                autoComplete="new-password"
                name="password"
                type="password"
                required
                minLength={8}
              />
            </label>
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button
              className={`${buttonStyles.button} ${styles.submit}`}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Create account"}
            </button>
          </form>
          <p className={styles.switch}>
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </>
      )}
    </section>
  );
}
