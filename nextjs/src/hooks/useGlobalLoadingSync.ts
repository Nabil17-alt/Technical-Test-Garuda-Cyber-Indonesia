"use client";

import { useEffect } from "react";
import { loadingStore } from "@/lib/loading-store";

export function useGlobalLoadingSync(
  key: string,
  active: boolean,
  label?: string
): void {
  useEffect(() => {
    loadingStore.set(key, active, label);
    return () => {
      loadingStore.set(key, false);
    };
  }, [key, active, label]);
}

