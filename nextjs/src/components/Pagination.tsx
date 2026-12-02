"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PaginationMeta } from "@/types/api";

interface PaginationProps {
  meta: PaginationMeta;
  perPage: 5 | 10;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: 5 | 10) => void;
  isLoading?: boolean;
}

export function Pagination({
  meta,
  perPage,
  onPageChange,
  onPerPageChange,
  isLoading = false,
}: PaginationProps) {
  const { current_page, last_page, total, from, to } = meta;

  const getPageNumbers = (): number[] => {
    const pages: number[] = [];
    const start = Math.max(1, current_page - 2);
    const end = Math.min(last_page, current_page + 2);
    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }
    return pages;
  };

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-box border border-base-300 bg-base-100 px-4 py-3 shadow-sm sm:flex-row">
      {/* Bagian Kiri: Info Jumlah Data & Pilihan Per Halaman */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm text-base-content/70 sm:justify-start">
        <span className="whitespace-nowrap">
          Menampilkan <strong className="font-semibold text-base-content">{from ?? 0}</strong> – <strong className="font-semibold text-base-content">{to ?? 0}</strong> dari{" "}
          <strong className="font-semibold text-base-content">{total}</strong> post
        </span>

        <span className="hidden h-4 w-px bg-base-300 sm:inline-block" aria-hidden="true" />

        <label className="flex items-center gap-2 whitespace-nowrap">
          <span className="text-xs text-base-content/65">Per halaman</span>
          <select
            aria-label="Jumlah data per halaman"
            className="select select-bordered select-xs w-16 font-medium"
            value={perPage}
            disabled={isLoading}
            onChange={(e) => onPerPageChange(Number(e.target.value) as 5 | 10)}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </label>
      </div>

      {/* Bagian Kanan: Navigasi Nomor Halaman */}
      {last_page > 1 && (
        <div className="join">
          <button
            type="button"
            className="btn join-item btn-sm px-2.5"
            disabled={isLoading || current_page <= 1}
            onClick={() => onPageChange(current_page - 1)}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {getPageNumbers().map((page) => (
            <button
              key={page}
              type="button"
              disabled={isLoading}
              onClick={() => onPageChange(page)}
              className={`btn join-item btn-sm min-w-8 ${
                page === current_page ? "btn-primary" : "btn-ghost bg-base-200/60 hover:bg-base-200"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            className="btn join-item btn-sm px-2.5"
            disabled={isLoading || current_page >= last_page}
            onClick={() => onPageChange(current_page + 1)}
            aria-label="Halaman berikutnya"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}