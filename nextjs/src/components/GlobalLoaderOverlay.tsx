"use client";

import { useSyncExternalStore } from "react";
import { GarudaLoader } from "@/components/GarudaLoader";
import { loadingStore } from "@/lib/loading-store";

export function GlobalLoaderOverlay() {
  const snapshot = useSyncExternalStore(
    loadingStore.subscribe,
    loadingStore.getSnapshot,
    loadingStore.getServerSnapshot
  );

  if (!snapshot.isLoading) return null;

  return <GarudaLoader label={snapshot.label} />;
}

