"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, UserPlus } from "lucide-react";
import { GarudaBrandLogo } from "@/components/GarudaBrandLogo";
import { GuestOnlyRoute } from "@/components/GuestOnlyRoute";
import { useAuth } from "@/context/AuthContext";
import { ApiClientError } from "@/lib/api-client";
import type { ValidationErrors } from "@/types/api";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});

    if (password !== passwordConfirmation) {
      setFieldErrors({
        password: ["Konfirmasi password tidak cocok."],
      });
      return;
    }

    setIsSubmitting(true);

    try {
      await signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        password_confirmation: passwordConfirmation,
      });
      router.push("/posts");
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        setFieldErrors(err.errors);
      } else {
        setErrorMessage("Gagal mendaftarkan akun. Silakan coba lagi.");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <GuestOnlyRoute>
      <div className="mx-auto max-w-3xl py-6 sm:py-10">
        <div className="grid overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-sm md:grid-cols-12">
          <div className="hidden flex-col justify-between bg-black p-8 text-white md:col-span-5 md:flex">
            <div className="flex flex-1 items-center justify-center">
              <GarudaBrandLogo variant="vertical" tone="red" />
            </div>
            <p className="text-center text-xs text-zinc-400">
              Pendaftaran Akun Baru
            </p>
          </div>

          <div className="p-7 md:col-span-7 sm:p-9">
            <div className="mb-6 space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">Sign Up</h1>
              <p className="text-sm text-base-content/65">
                Lengkapi data berikut untuk membuat akun baru.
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
                  Nama Lengkap
                </legend>
                <input
                  type="text"
                  className={`input input-bordered w-full ${
                    fieldErrors.name ? "input-error" : ""
                  }`}
                  placeholder="Nama lengkap Anda"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  minLength={2}
                  required
                />
                {fieldErrors.name && (
                  <p className="label text-error">{fieldErrors.name[0]}</p>
                )}
              </fieldset>

              <fieldset className="fieldset">
                <legend className="fieldset-legend text-sm font-medium">
                  Email
                </legend>
                <input
                  type="email"
                  className={`input input-bordered w-full ${
                    fieldErrors.email ? "input-error" : ""
                  }`}
                  placeholder="nama@email.com"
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
                  placeholder="Minimal 8 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                {fieldErrors.password && (
                  <p className="label text-error">{fieldErrors.password[0]}</p>
                )}
              </fieldset>

              <fieldset className="fieldset">
                <legend className="fieldset-legend text-sm font-medium">
                  Konfirmasi Password
                </legend>
                <input
                  type="password"
                  className="input input-bordered w-full"
                  placeholder="Ulangi password"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </fieldset>

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isSubmitting}
              >
                <UserPlus className="h-4 w-4" />
                {isSubmitting ? "Mendaftarkan..." : "Sign Up"}
              </button>
            </form>

            <p className="mt-6 border-t border-base-200 pt-4 text-center text-xs text-base-content/65">
              Sudah memiliki akun?{" "}
              <Link href="/login" className="link link-primary font-medium">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </GuestOnlyRoute>
  );
}
