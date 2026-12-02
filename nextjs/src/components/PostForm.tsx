"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowLeft, Save } from "lucide-react";
import { useGlobalLoadingSync } from "@/hooks/useGlobalLoadingSync";
import { ApiClientError } from "@/lib/api-client";
import type { PostPayload, ValidationErrors } from "@/types/api";

interface PostFormProps {
  mode: "create" | "edit";
  initialValues?: PostPayload;
  cancelHref: string;
  onSubmit: (payload: PostPayload) => Promise<void>;
}

export function PostForm({
  mode,
  initialValues = { title: "", body: "" },
  cancelHref,
  onSubmit,
}: PostFormProps) {
  const [title, setTitle] = useState(initialValues.title);
  const [body, setBody] = useState(initialValues.body);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});

  useGlobalLoadingSync(
    "post-submit",
    isSubmitting,
    mode === "create" ? "Menyimpan post..." : "Memperbarui post..."
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        body: body.trim(),
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        setFieldErrors(err.errors);
      } else {
        setErrorMessage("Terjadi kesalahan tak terduga. Silakan coba lagi.");
      }
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card border border-base-300 bg-base-100 shadow-sm">
      <div className="card-body gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {mode === "create" ? "Buat Post" : "Edit Post"}
            </h1>
          </div>
          <Link href={cancelHref} className="btn btn-ghost btn-sm">
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
        </div>

        {errorMessage && (
          <div role="alert" className="alert alert-error">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset className="fieldset">
            <legend className="fieldset-legend text-sm font-medium">
              Judul Post <span className="text-error">*</span>
            </legend>
            <input
              type="text"
              className={`input input-bordered w-full ${
                fieldErrors.title ? "input-error" : ""
              }`}
              placeholder="Contoh: Implementasi REST API dengan Laravel Sanctum"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={255}
              required
            />
            {fieldErrors.title ? (
              <p className="label text-error">{fieldErrors.title[0]}</p>
            ) : (
              <p className="label text-xs text-base-content/60">
                Minimal 3 karakter, maksimal 255 karakter.
              </p>
            )}
          </fieldset>

          <fieldset className="fieldset">
            <legend className="fieldset-legend text-sm font-medium">
              Konten Post <span className="text-error">*</span>
            </legend>
            <textarea
              className={`textarea textarea-bordered min-h-48 w-full leading-relaxed ${
                fieldErrors.body ? "textarea-error" : ""
              }`}
              placeholder="Tuliskan isi lengkap post Anda di sini..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
            />
            {fieldErrors.body ? (
              <p className="label text-error">{fieldErrors.body[0]}</p>
            ) : (
              <p className="label text-xs text-base-content/60">
                Minimal 10 karakter ({body.trim().length} karakter saat ini).
              </p>
            )}
          </fieldset>

          <div className="flex items-center justify-end gap-3 pt-2">
            <Link href={cancelHref} className="btn btn-ghost">
              Batal
            </Link>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
            >
              <Save className="h-4 w-4" />
              {isSubmitting
                ? "Menyimpan..."
                : mode === "create"
                  ? "Publikasikan Post"
                  : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

