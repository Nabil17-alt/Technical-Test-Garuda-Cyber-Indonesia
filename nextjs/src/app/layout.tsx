import type { Metadata } from "next";
import { GlobalLoaderOverlay } from "@/components/GlobalLoaderOverlay";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arsip & Catatan Sejarah Indonesia — Garuda Cyber Indonesia",
  description: "Platform dokumentasi peristiwa bersejarah, perjuangan bangsa, dan catatan sejarah Indonesia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" data-theme="garuda-light" className="h-full antialiased">
      <body className="flex min-h-screen flex-col bg-base-200 font-sans text-base-content">
        <GlobalLoaderOverlay />
        <AuthProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-base-300 bg-base-100 py-4 text-center text-xs text-base-content/60">
            Muhammad Nabil, S.Kom &copy; {new Date().getFullYear()} PT Garuda Cyber Indonesia
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
