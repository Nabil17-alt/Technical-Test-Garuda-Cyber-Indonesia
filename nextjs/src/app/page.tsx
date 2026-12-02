"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { GarudaBrandLogo } from "@/components/GarudaBrandLogo";
import { useAuth } from "@/context/AuthContext";
import { useGlobalLoadingSync } from "@/hooks/useGlobalLoadingSync";

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const isPending = isLoading || isAuthenticated;

  useGlobalLoadingSync("home-redirect", isPending);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/posts");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isPending) {
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl py-8 sm:py-14">
      <div className="grid overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm md:grid-cols-12">
        <div className="flex flex-col justify-between bg-black p-8 text-white md:col-span-5 sm:p-10">
          <div>
            <GarudaBrandLogo variant="horizontal" tone="red" />
          </div>

          <div className="mt-10 space-y-3">
            <div className="h-1 w-10 bg-[#d40000]" />
            <p className="text-sm leading-relaxed text-zinc-400">
              Platform dokumentasi peristiwa bersejarah, perjuangan bangsa, dan
              catatan sejarah Indonesia.
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center p-8 md:col-span-7 sm:p-10">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Arsip &amp; Catatan Sejarah Indonesia
            </h1>
            <p className="text-sm leading-relaxed text-base-content/70">
              Masuk dengan akun Anda untuk membaca, menulis, dan mengelola
              catatan sejarah.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="btn btn-primary">
              Sign In
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/register" className="btn btn-outline">
              Buat Akun
            </Link>
          </div>

          <div className="mt-8 border-t border-base-200 pt-5 text-xs text-base-content/60">
            Akun uji coba:{" "}
            <span className="font-mono text-base-content/80">
              demo@garudacyber.co.id
            </span>{" "}
            / <span className="font-mono text-base-content/80">password123</span>
          </div>
        </div>
      </div>
    </div>
  );
}
