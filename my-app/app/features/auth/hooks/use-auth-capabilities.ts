"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { fetchAuthCapabilities } from "../services/auth-service";
import type { AuthCapabilities } from "../types";

type CapabilitiesState =
  | { status: "loading" }
  | { status: "ready"; capabilities: AuthCapabilities }
  | { status: "error"; message: string };

export function useAuthCapabilities() {
  const pathname = usePathname();
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<CapabilitiesState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetchAuthCapabilities(controller.signal)
      .then((capabilities) => {
        setState({ status: "ready", capabilities });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not check account permissions.",
          });
        }
      });

    return () => controller.abort();
  }, [pathname, reloadKey]);

  const refresh = useCallback(() => {
    setState({ status: "loading" });
    setReloadKey((key) => key + 1);
  }, []);
  return { state, refresh };
}
