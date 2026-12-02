"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, LogIn } from "lucide-react";
import { GarudaBrandLogo } from "@/components/GarudaBrandLogo";
import { GuestOnlyRoute } from "@/components/GuestOnlyRoute";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api-client";
import type { ValidationErrors } from "@/types/api";

export default function LoginPage() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  const fillDemoCredentials = () => {
    setEmail("demo@garudacyber.co.id");
    setPassword("password123");
    setErrorMessage(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await signIn({ email: email.trim(), password });
      router.push("/posts");
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        setFieldErrors(err.errors);
      } else {
        setErrorMessage("Gagal melakukan login. Silakan coba lagi.");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <GuestOnlyRoute>
      <div className="mx-auto max-w-3xl py-6 sm:py-10">
        <div className="grid overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm md:grid-cols-12">
          <div className="hidden flex-col justify-between bg-[#d40000] p-8 text-white md:col-span-5 md:flex">
            <div className="flex flex-1 items-center justify-center">
              <GarudaBrandLogo variant="vertical" tone="white" />
            </div>
            <p className="text-center text-xs text-white/80">
              Arsip &amp; Catatan Sejarah Indonesia
            </p>
          </div>

          <div className="p-7 md:col-span-7 sm:p-9">
            <div className="mb-6 space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">Sign In</h1>
              <p className="text-sm text-base-content/65">
                Masukkan email dan password akun Anda.
              </p>
            </div>

            {errorMessage && (
              <div role="alert" className="alert alert-error mb-5 text-sm">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <fieldset className="fieldset">
                <legend className="fieldset-legend text-sm font-medium">
                  Email
                </legend>
                <input
                  type="email"
                  className={`input input-bordered w-full ${
                    fieldErrors.email ? "input-error" : ""
                  }`}
                  placeholder="nama@garudacyber.co.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
                {fieldErrors.email && (
                  <p className="label text-error">{fieldErrors.email[0]}</p>
                )}
              </fieldset>

              <fieldset className="fieldset">
                <legend className="fieldset-legend text-sm font-medium">
                  Password
                </legend>
                <input
                  type="password"
                  className={`input input-bordered w-full ${
                    fieldErrors.password ? "input-error" : ""
                  }`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                {fieldErrors.password && (
                  <p className="label text-error">{fieldErrors.password[0]}</p>
                )}
              </fieldset>

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isSubmitting}
              >
                <LogIn className="h-4 w-4" />
                {isSubmitting ? "Memproses..." : "Sign In"}
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-base-200 pt-4 text-xs text-base-content/65">
              <span>
                Belum punya akun?{" "}
                <Link href="/register" className="link link-primary font-medium">
                  Sign Up
                </Link>
              </span>

              <button
                type="button"
                onClick={fillDemoCredentials}
                className="link link-hover text-base-content/70">
                Isi akun demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </GuestOnlyRoute>
  );
}
