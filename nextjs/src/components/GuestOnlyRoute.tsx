"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useGlobalLoadingSync } from "@/hooks/useGlobalLoadingSync";

export function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const isPending = isLoading || isAuthenticated;

  useGlobalLoadingSync("guest-route", isPending);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/posts");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isPending) {
    return null;
  }

  return <>{children}</>;
}
