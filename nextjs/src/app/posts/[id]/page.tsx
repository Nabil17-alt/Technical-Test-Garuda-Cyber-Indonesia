"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";
import { DeletePostModal } from "@/components/DeletePostModal";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useGlobalLoadingSync } from "@/hooks/useGlobalLoadingSync";
import { ApiClientError } from "@/lib/api-client";
import { formatDateTime, getInitials } from "@/lib/format";
import { deletePost, getPost } from "@/lib/services/posts";
import type { Post } from "@/types/api";

function PostDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useGlobalLoadingSync("post-detail", isLoading, "Memuat detail post...");

  useEffect(() => {
    if (!isAuthenticated || !params.id) return;

    let active = true;

    getPost(params.id)
      .then((response) => {
        if (active) {
          setErrorMessage(null);
          setPost(response.data);
        }
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiClientError) {
          setErrorStatus(err.status);
          setErrorMessage(
            err.status === 404
              ? "Post tidak ditemukan atau telah dihapus."
              : err.message
          );
        } else {
          setErrorMessage("Gagal memuat detail post.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, params.id]);

  const handleDelete = async () => {
    if (!post) return;
    setIsDeleting(true);

    try {
      await deletePost(post.id);
      router.push("/posts");
    } catch (err) {
      setIsDeleteModalOpen(false);
      setIsDeleting(false);
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Gagal menghapus post.");
      }
    }
  };

  if (isLoading) {
    return null;
  }

  if (errorMessage || !post) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div role="alert" className="alert alert-error">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <div>
            <h2 className="font-bold">
              {errorStatus === 404 ? "404 — Post Tidak Ditemukan" : "Terjadi Kesalahan"}
            </h2>
            <p className="text-sm">{errorMessage ?? "Post tidak tersedia."}</p>
          </div>
        </div>
        <Link href="/posts" className="btn btn-outline btn-sm">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Post
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/posts" className="btn btn-ghost btn-sm">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Post
        </Link>

        {post.is_owner && (
          <div className="flex items-center gap-2">
            <Link
              href={`/posts/${post.id}/edit`}
              className="btn btn-outline btn-sm"
            >
              <Pencil className="h-4 w-4" />
              Edit Post
            </Link>
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              className="btn btn-error btn-outline btn-sm"
            >
              <Trash2 className="h-4 w-4" />
              Hapus Post
            </button>
          </div>
        )}
      </div>

      <article className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body gap-6 p-6 sm:p-8">
          <header className="space-y-4 border-b border-base-200 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              {post.is_owner && (
                <span className="badge badge-primary badge-soft badge-sm font-medium">
                  Post Milik Anda
                </span>
              )}
              <span className="badge badge-ghost badge-sm">ID #{post.id}</span>
            </div>

            <h1 className="text-2xl font-extrabold leading-snug tracking-tight sm:text-3xl">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-base-content/70">
              <div className="flex items-center gap-2.5">
                <div className="avatar avatar-placeholder">
                  <div className="w-9 rounded-full bg-primary text-xs font-semibold text-primary-content">
                    <span>{getInitials(post.author?.name)}</span>
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-base-content">
                    {post.author?.name ?? "Pengguna"}
                  </p>
                  <p className="text-xs text-base-content/60">
                    {post.author?.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-xs sm:items-end">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Dibuat: {formatDateTime(post.created_at)}
                </span>
                {post.updated_at !== post.created_at && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Diperbarui: {formatDateTime(post.updated_at)}
                  </span>
                )}
              </div>
            </div>
          </header>

          <div className="whitespace-pre-line text-base leading-relaxed text-base-content/90">
            {post.body}
          </div>
        </div>
      </article>

      <DeletePostModal
        isOpen={isDeleteModalOpen}
        postTitle={post.title}
        isDeleting={isDeleting}
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function PostDetailPage() {
  return (
    <ProtectedRoute>
      <PostDetailContent />
    </ProtectedRoute>
  );
}
