"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/features/Sidebar";
import { StatsBar } from "@/components/features/StatsBar";
import { MobileNav } from "@/components/features/MobileNav";
import { useUserStore } from "@/store/useUserStore";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const loading = useUserStore((s) => s.loading);
  const error = useUserStore((s) => s.error);
  const fetchUser = useUserStore((s) => s.fetchUser);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => { if (error) router.replace("/login"); }, [error, router]);

  if (!user) return <div className="min-h-screen flex items-center justify-center bg-duo-bg text-duo-wolf font-extrabold">{loading ? "Cargando tu cuenta…" : "Abriendo inicio de sesión…"}</div>;

  return (
    <div className="flex min-h-screen bg-duo-bg">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <StatsBar />
        <main className="flex-1 px-4 pb-20 md:pb-4">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
