"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, ShieldAlert } from "lucide-react";
import { PostForm } from "@/components/PostForm";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useGlobalLoadingSync } from "@/hooks/useGlobalLoadingSync";
import { ApiClientError } from "@/lib/api-client";
import { getPost, updatePost } from "@/lib/services/posts";
import type { Post, PostPayload } from "@/types/api";

function EditPostContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useGlobalLoadingSync("post-edit", isLoading, "Memuat data post...");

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
          setErrorMessage(
            err.status === 404
              ? "Post tidak ditemukan."
              : err.message
          );
        } else {
          setErrorMessage("Gagal memuat data post.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, params.id]);

  const handleUpdate = async (payload: PostPayload) => {
    if (!post) return;
    await updatePost(post.id, payload);
    router.push(`/posts/${post.id}`);
  };

  if (isLoading) {
    return null;
  }

  if (errorMessage || !post) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div role="alert" className="alert alert-error">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMessage ?? "Post tidak ditemukan."}</span>
        </div>
        <Link href="/posts" className="btn btn-outline btn-sm">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Post
        </Link>
      </div>
    );
  }

  if (!post.is_owner) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div role="alert" className="alert alert-warning">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <div>
            <h2 className="font-bold">403 — Akses Ditolak</h2>
            <p className="text-sm">
              Anda tidak memiliki izin untuk mengedit post ini karena Anda bukan
              penulisnya.
            </p>
          </div>
        </div>
        <Link href={`/posts/${post.id}`} className="btn btn-outline btn-sm">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Detail Post
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PostForm
        mode="edit"
        initialValues={{ title: post.title, body: post.body }}
        cancelHref={`/posts/${post.id}`}
        onSubmit={handleUpdate}
      />
    </div>
  );
}

export default function EditPostPage() {
  return (
    <ProtectedRoute>
      <EditPostContent />
    </ProtectedRoute>
  );
}
