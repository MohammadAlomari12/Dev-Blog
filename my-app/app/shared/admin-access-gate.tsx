"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ErrorState, LoadingState } from "./async-state";
import { useAuthCapabilities } from "../features/auth/hooks/use-auth-capabilities";
import buttonStyles from "./button.module.css";

export default function AdminAccessGate({
  children,
}: {
  children: ReactNode;
}) {
  const { state } = useAuthCapabilities();

  if (state.status === "loading") {
    return <LoadingState>Checking admin access...</LoadingState>;
  }
  if (state.status === "error") {
    return (
      <ErrorState
        heading="Admin access could not be checked"
        message={state.message}
      />
    );
  }
  if (!state.capabilities.canManageUsers) {
    return (
      <ErrorState
        heading={
          state.capabilities.authenticated
            ? "Admin dashboard unavailable"
            : "Sign in required"
        }
        message={
          state.capabilities.authenticated
            ? "Your backend account is not permitted to manage users."
            : "Sign in with an approved author account to open the Admin dashboard."
        }
        action={
          state.capabilities.authenticated ? undefined : (
            <Link className={buttonStyles.button} href="/login">
              Sign in
            </Link>
          )
        }
      />
    );
  }

  return children;
}
