"use client";

import { useEffect, useRef, useState } from "react";
import {
  deleteAccount,
  fetchManagedAccounts,
  moderateAccount,
} from "../features/auth/services/auth-service";
import type {
  AccountAction,
  ManagedAccount,
} from "../features/auth/types";
import { ErrorState, LoadingState } from "../shared/async-state";
import buttonStyles from "../shared/button.module.css";
import styles from "./admin-dashboard.module.css";

type AccountFilter = "pending" | "all";

function getStatusClass(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return styles.pending;
    case "approved":
      return styles.approved;
    case "rejected":
      return styles.rejected;
    case "deleted":
      return styles.deleted;
    default:
      return "";
  }
}

export default function AdminDashboard() {
  const [accounts, setAccounts] = useState<ManagedAccount[] | null>(null);
  const [filter, setFilter] = useState<AccountFilter>("pending");
  const [accountToDelete, setAccountToDelete] =
    useState<ManagedAccount | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAccount, setBusyAccount] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const deleteDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchManagedAccounts(controller.signal)
      .then((loadedAccounts) => {
        setAccounts(loadedAccounts);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load accounts.",
          );
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  function getAccountKey(account: ManagedAccount) {
    return `${account.account_type}:${account.id}`;
  }

  async function changeStatus(account: ManagedAccount, action: AccountAction) {
    setBusyAccount(getAccountKey(account));
    setActionError(null);
    try {
      await moderateAccount(account, action);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not update this account.",
      );
    } finally {
      setBusyAccount(null);
    }
  }

  function confirmDelete(account: ManagedAccount) {
    setAccountToDelete(account);
    deleteDialog.current?.showModal();
  }

  async function handleDelete() {
    if (!accountToDelete) {
      return;
    }

    setBusyAccount(getAccountKey(accountToDelete));
    setActionError(null);
    try {
      await deleteAccount(accountToDelete);
      deleteDialog.current?.close();
      setAccountToDelete(null);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not delete this account.",
      );
    } finally {
      setBusyAccount(null);
    }
  }

  if (loadError) {
    return (
      <ErrorState
        heading="Accounts could not be loaded"
        message={loadError}
        action={
          <button
            className={buttonStyles.button}
            type="button"
            onClick={() => {
              setLoadError(null);
              setAccounts(null);
              setReloadKey((key) => key + 1);
            }}
          >
            Retry
          </button>
        }
      />
    );
  }

  if (!accounts) {
    return <LoadingState>Loading accounts...</LoadingState>;
  }

  const visibleAccounts =
    filter === "pending"
      ? accounts.filter((account) => account.status === "pending")
      : accounts;

  return (
    <section className={styles.page} aria-labelledby="dashboard-title">
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>Management</p>
          <h1 className={styles.title} id="dashboard-title">Admin dashboard</h1>
          <p className={styles.description}>
            Review pending accounts and manage registered users and authors.
          </p>
        </div>
      </div>

      <p className={styles.notice}>
        Account records and moderation actions are provided by the backend.
      </p>
      {actionError && (
        <p className={styles.actionError} role="alert">{actionError}</p>
      )}

      <div className={styles.summary} aria-label="Account summary">
        <div className={styles.summaryCard}>
          <span>Pending</span>
          <strong>
            {accounts.filter((account) => account.status === "pending").length}
          </strong>
        </div>
        <div className={styles.summaryCard}>
          <span>All accounts</span>
          <strong>{accounts.length}</strong>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.tabs} role="group" aria-label="Filter accounts">
          <button
            className={filter === "pending" ? styles.selectedTab : styles.tab}
            type="button"
            aria-pressed={filter === "pending"}
            onClick={() => setFilter("pending")}
          >
            Pending
          </button>
          <button
            className={filter === "all" ? styles.selectedTab : styles.tab}
            type="button"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All accounts
          </button>
        </div>
        <span className={styles.count}>
          {visibleAccounts.length}{" "}
          {visibleAccounts.length === 1 ? "account" : "accounts"}
        </span>
      </div>

      {visibleAccounts.length === 0 ? (
        <p className={styles.empty}>No accounts are in this view.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Account</th>
                <th scope="col">Type</th>
                <th scope="col">Status</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleAccounts.map((account) => (
                <tr key={`${account.account_type}-${account.id}`}>
                  <td>
                    <span className={styles.displayName}>
                      {account.display_name}
                    </span>
                    <span className={styles.username}>@{account.username}</span>
                  </td>
                  <td>{account.account_type}</td>
                  <td>
                    <span
                      className={`${styles.status} ${getStatusClass(account.status)}`}
                    >
                      {account.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {account.status === "pending" && (
                        <button
                          className={`${buttonStyles.button} ${styles.approve}`}
                          type="button"
                          disabled={busyAccount !== null}
                          onClick={() => changeStatus(account, "approve")}
                        >
                          Approve
                        </button>
                      )}
                      {account.status === "pending" && (
                        <button
                          className={`${buttonStyles.button} ${styles.reject}`}
                          type="button"
                          disabled={busyAccount !== null}
                          onClick={() => changeStatus(account, "reject")}
                        >
                          Reject
                        </button>
                      )}
                      {account.status !== "deleted" && (
                        <button
                          className={`${buttonStyles.button} ${styles.delete}`}
                          type="button"
                          disabled={busyAccount !== null}
                          onClick={() => confirmDelete(account)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <dialog
        className={styles.dialog}
        ref={deleteDialog}
        aria-labelledby="delete-title"
        onClose={() => setAccountToDelete(null)}
      >
        <h2 id="delete-title">Delete this account?</h2>
        <p>
          Are you sure you want to delete{" "}
          <strong>{accountToDelete?.display_name}</strong>? This sends a delete
          request to the backend.
        </p>
        <div className={styles.dialogActions}>
          <button
            className={`${buttonStyles.button} ${styles.cancel}`}
            type="button"
            disabled={busyAccount !== null}
            onClick={() => deleteDialog.current?.close()}
          >
            Cancel
          </button>
          <button
            className={`${buttonStyles.button} ${styles.delete}`}
            type="button"
            disabled={busyAccount !== null}
            onClick={handleDelete}
          >
            {accountToDelete &&
            busyAccount === getAccountKey(accountToDelete)
              ? "Deleting..."
              : "Delete account"}
          </button>
        </div>
      </dialog>
    </section>
  );
}
