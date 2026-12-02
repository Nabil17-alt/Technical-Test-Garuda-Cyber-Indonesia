"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LogOut, Menu, Moon, Plus, Sun } from "lucide-react";
import { GarudaBrandLogo } from "@/components/GarudaBrandLogo";
import { useAuth } from "@/context/AuthContext";
import { getInitials } from "@/lib/format";

const THEME_STORAGE_KEY = "garuda_cyber_theme";
const THEME_CHANGE_EVENT = "garuda-theme-change";

type ThemeMode = "garuda-light" | "garuda-dark";

function subscribeTheme(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  return window.localStorage.getItem(THEME_STORAGE_KEY) === "garuda-dark"
    ? "garuda-dark"
    : "garuda-light";
}

function getThemeServerSnapshot(): ThemeMode {
  return "garuda-light";
}

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, signOut } = useAuth();
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot
  );
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const next: ThemeMode =
      theme === "garuda-light" ? "garuda-dark" : "garuda-light";
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    await signOut();
    setIsLoggingOut(false);
  };

  const isPostsIndex = pathname === "/posts";
  const isCreatePost = pathname.startsWith("/posts/create");

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800 bg-black text-zinc-100">
      <div className="navbar mx-auto max-w-6xl px-4">
        <div className="navbar-start gap-2">
          {isAuthenticated && (
            <div className="dropdown lg:hidden">
              <div
                tabIndex={0}
                role="button"
                aria-label="Menu navigasi"
                className="btn btn-ghost btn-sm btn-square text-zinc-200 hover:bg-zinc-900"
              >
                <Menu className="h-5 w-5" />
              </div>
              <ul
                tabIndex={0}
                className="menu menu-sm dropdown-content mt-3 w-52 rounded-box border border-zinc-800 bg-zinc-950 p-2 text-zinc-100 shadow-lg"
              >
                <li>
                  <Link
                    href="/posts"
                    className={isPostsIndex ? "bg-[#d40000] text-white" : ""}
                  >
                    Daftar Post
                  </Link>
                </li>
                <li>
                  <Link
                    href="/posts/create"
                    className={isCreatePost ? "bg-[#d40000] text-white" : ""}
                  >
                    Buat Post
                  </Link>
                </li>
              </ul>
            </div>
          )}

          <Link
            href={isAuthenticated ? "/posts" : "/"}
            className="flex items-center py-1 transition-opacity hover:opacity-90"
            aria-label="Garuda Cyber Indonesia"
          >
            <GarudaBrandLogo variant="horizontal" tone="red" />
          </Link>
        </div>

        {isAuthenticated && (
          <div className="navbar-center hidden lg:flex">
            <ul className="menu menu-horizontal gap-1 px-1">
              <li>
                <Link
                  href="/posts"
                  className={`font-medium ${
                    isPostsIndex
                      ? "bg-[#d40000] text-white hover:bg-[#b80000]"
                      : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  Daftar Post
                </Link>
              </li>
              <li>
                <Link
                  href="/posts/create"
                  className={`font-medium ${
                    isCreatePost
                      ? "bg-[#d40000] text-white hover:bg-[#b80000]"
                      : "text-zinc-300 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  <Plus className="h-4 w-4" />
                  Buat Post
                </Link>
              </li>
            </ul>
          </div>
        )}

        <div className="navbar-end gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Ganti tema tampilan"
            title={
              theme === "garuda-light"
                ? "Aktifkan mode gelap"
                : "Aktifkan mode terang"
            }
            className="btn btn-ghost btn-sm btn-square text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            {theme === "garuda-light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          {isAuthenticated && user ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-sm gap-2 px-2 text-zinc-100 hover:bg-zinc-900"
              >
                <div className="avatar avatar-placeholder">
                  <div className="w-7 rounded-full bg-[#d40000] text-xs font-semibold text-white">
                    <span>{getInitials(user.name)}</span>
                  </div>
                </div>
                <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">
                  {user.name}
                </span>
              </div>
              <ul
                tabIndex={0}
                className="menu menu-sm dropdown-content mt-3 w-60 rounded-box border border-zinc-800 bg-zinc-950 p-2 text-zinc-100 shadow-lg"
              >
                <li className="menu-title px-3 py-1.5">
                  <span className="block truncate font-semibold text-white">
                    {user.name}
                  </span>
                  <span className="block truncate text-xs font-normal text-zinc-400">
                    {user.email}
                  </span>
                </li>
                <div className="divider my-1 before:bg-zinc-800 after:bg-zinc-800" />
                <li>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={isLoggingOut}
                    className="text-red-400 hover:bg-zinc-900"
                  >
                    <LogOut className="h-4 w-4" />
                    {isLoggingOut ? "Keluar..." : "Sign Out"}
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="btn btn-ghost btn-sm text-zinc-200 hover:bg-zinc-900 hover:text-white"
              >
                Sign In
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
