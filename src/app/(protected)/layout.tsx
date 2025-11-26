"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  // Add timeout for loading state
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      if (loading) {
        setLoadingTimeout(true);
      }
    }, 5000); // 5 second timeout
    
    return () => clearTimeout(timer);
  }, [loading]);

  if (loading || (!user && typeof window !== "undefined")) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-200">
        <div className="text-center">
          <p className="text-sm text-zinc-400">Loading session…</p>
          {loadingTimeout && (
            <div className="mt-4 max-w-md rounded-lg border border-red-800 bg-red-950/20 p-4 text-left">
              <p className="text-xs font-semibold text-red-400">Loading timeout</p>
              <p className="mt-2 text-xs text-zinc-400">
                This might indicate missing Firebase configuration. Check:
              </p>
              <ul className="mt-2 list-inside list-disc text-xs text-zinc-500">
                <li>Firebase environment variables are set in Vercel</li>
                <li>Browser console for error messages</li>
                <li>Vercel deployment logs</li>
              </ul>
              <button
                onClick={() => router.push("/login")}
                className="mt-3 rounded bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-500"
              >
                Go to Login
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!user) return null;

  const isAdmin = user.role === "superadmin";

  return (
    <div className="flex min-h-screen flex-col bg-zinc-100 text-zinc-900 dark:bg-black dark:text-zinc-50">
      <header className="border-b border-zinc-200 bg-white/80 px-4 py-3 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
              VC
            </div>
            <div>
              <p className="text-sm font-semibold">Video CCTV</p>
              <p className="text-[11px] text-zinc-500">
                {user.email} · {user.role}
              </p>
            </div>
          </div>
          <nav className="flex items-center gap-2 text-xs font-medium">
            <button
              type="button"
              className={`rounded-full px-3 py-1 ${
                pathname === "/dashboard"
                  ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
              onClick={() => router.push("/dashboard")}
            >
              My Cameras
            </button>
            {isAdmin && (
              <button
                type="button"
                className={`rounded-full px-3 py-1 ${
                  pathname === "/admin"
                    ? "bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
                onClick={() => router.push("/admin")}
              >
                Admin
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/login");
              }}
              className="rounded-full px-3 py-1 text-zinc-500 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6">
        {children}
      </main>
    </div>
  );
}


