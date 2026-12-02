"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { DeletePostModal } from "@/components/DeletePostModal";
import { Pagination } from "@/components/Pagination";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { useGlobalLoadingSync } from "@/hooks/useGlobalLoadingSync";
import { ApiClientError } from "@/lib/api-client";
import { formatDateTime, getInitials } from "@/lib/format";
import { deletePost, getPosts } from "@/lib/services/posts";
import type { PaginationMeta, Post } from "@/types/api";

function PostsListContent() {
  const { isAuthenticated } = useAuth();

  const [posts, setPosts] = useState<Post[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<5 | 10>(5);
  const [mineOnly, setMineOnly] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [activeSearch, setActiveSearch] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [postToDelete, setPostToDelete] = useState<Post | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [reloadNonce, setReloadNonce] = useState(0);

  useGlobalLoadingSync("posts-list", isLoading, "Memuat daftar post...");

  useEffect(() => {
    if (!isAuthenticated) return;

    let active = true;

    getPosts({
      page,
      perPage,
      search: activeSearch,
      mine: mineOnly,
    })
      .then((response) => {
        if (!active) return;
        setErrorMessage(null);
        setPosts(response.data);
        setMeta(response.meta);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiClientError) {
          setErrorMessage(err.message);
        } else {
          setErrorMessage("Gagal memuat daftar post.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, page, perPage, activeSearch, mineOnly, reloadNonce]);

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setPage(1);
    setActiveSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setIsLoading(true);
    setSearchInput("");
    setActiveSearch("");
    setPage(1);
  };

  const handleFilterChange = (mine: boolean) => {
    if (mine === mineOnly) return;
    setIsLoading(true);
    setMineOnly(mine);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === page) return;
    setIsLoading(true);
    setPage(nextPage);
  };

  const handlePerPageChange = (nextPerPage: 5 | 10) => {
    if (nextPerPage === perPage) return;
    setIsLoading(true);
    setPerPage(nextPerPage);
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    setIsDeleting(true);
    setErrorMessage(null);

    try {
      await deletePost(postToDelete.id);
      setFeedbackMessage(`Post "${postToDelete.title}" berhasil dihapus.`);
      setPostToDelete(null);
      setIsLoading(true);

      // Move back one page if deleting the last item on a non-first page
      if (posts.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        setReloadNonce((prev) => prev + 1);
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Gagal menghapus post.");
      }
      setPostToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Daftar Post</h1>
          <p className="mt-0.5 text-sm text-base-content/65">
            {meta ? `${meta.total} publikasi tersedia` : "Publikasi & catatan"}
          </p>
        </div>

        <Link href="/posts/create" className="btn btn-primary">
          <Plus className="h-4 w-4" />
          Buat Post
        </Link>
      </div>

      {feedbackMessage && (
        <div role="status" className="alert alert-success">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{feedbackMessage}</span>
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Tutup notifikasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="alert alert-error">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-box border border-base-300 bg-base-100 p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div role="tablist" className="tabs tabs-box w-fit">
          <button
            type="button"
            role="tab"
            className={`tab ${!mineOnly ? "tab-active font-medium" : ""}`}
            onClick={() => handleFilterChange(false)}
          >
            Semua Post
          </button>
          <button
            type="button"
            role="tab"
            className={`tab ${mineOnly ? "tab-active font-medium" : ""}`}
            onClick={() => handleFilterChange(true)}
          >
            Post Saya
          </button>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full items-center gap-2 md:max-w-sm"
        >
          <label className="input input-bordered input-sm flex flex-1 items-center gap-2">
            <Search className="h-4 w-4 text-base-content/50" />
            <input
              type="text"
              className="grow"
              placeholder="Cari judul atau konten post..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="btn btn-ghost btn-xs btn-circle"
                aria-label="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>
          <button type="submit" className="btn btn-neutral btn-sm">
            Cari
          </button>
        </form>
      </div>

      {!isLoading && posts.length === 0 ? (
        <div className="card border border-base-300 bg-base-100 py-14 text-center shadow-sm">
          <div className="mx-auto flex max-w-md flex-col items-center gap-3 px-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-base-200 text-base-content/50">
              <FileText className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">Belum ada post ditemukan</h2>
            <p className="text-sm text-base-content/70">
              {activeSearch
                ? `Tidak ada post yang cocok dengan kata kunci "${activeSearch}".`
                : mineOnly
                  ? "Anda belum membuat post apa pun. Mulai tulis post pertama Anda!"
                  : "Belum ada post yang tersedia saat ini."}
            </p>
            <div className="mt-2 flex gap-2">
              {activeSearch && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="btn btn-ghost btn-sm"
                >
                  Reset Pencarian
                </button>
              )}
              <Link href="/posts/create" className="btn btn-primary btn-sm">
                <Plus className="h-4 w-4" />
                Buat Post Baru
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post) => (
            <article
              key={post.id}
              className="card border border-base-300 bg-base-100 shadow-sm transition-colors hover:border-primary/40"
            >
              <div className="card-body gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/posts/${post.id}`}
                        className="card-title text-lg transition-colors hover:text-primary"
                      >
                        {post.title}
                      </Link>
                      {post.is_owner && (
                        <span className="badge badge-primary badge-outline badge-sm font-medium">
                          Milik Anda
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-base-content/65">
                      <span className="font-medium text-base-content/80">
                        {post.author?.name ?? "Pengguna"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDateTime(post.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-base-content/80">
                  {post.body}
                </p>

                <div className="card-actions mt-1 items-center justify-end gap-2 border-t border-base-200 pt-3">
                  <Link
                    href={`/posts/${post.id}`}
                    className="btn btn-ghost btn-sm"
                  >
                    <Eye className="h-4 w-4" />
                    Lihat Detail
                  </Link>

                  {post.is_owner && (
                    <>
                      <Link
                        href={`/posts/${post.id}/edit`}
                        className="btn btn-outline btn-sm"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setPostToDelete(post)}
                        className="btn btn-outline btn-error btn-sm"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {meta && (
        <Pagination
          meta={meta}
          perPage={perPage}
          onPageChange={handlePageChange}
          onPerPageChange={handlePerPageChange}
          isLoading={isLoading}
        />
      )}

      <DeletePostModal
        isOpen={Boolean(postToDelete)}
        postTitle={postToDelete?.title ?? ""}
        isDeleting={isDeleting}
        onCancel={() => setPostToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default function PostsPage() {
  return (
    <ProtectedRoute>
      <PostsListContent />
    </ProtectedRoute>
  );
}
