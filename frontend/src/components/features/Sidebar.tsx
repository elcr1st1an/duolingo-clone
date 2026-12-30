"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GraduationCap, School, HelpCircle, LogOut, MoreHorizontal } from "lucide-react";
import clsx from "clsx";
import { Logo } from "./art/Logo";
import { DuoOwl } from "./art/DuoOwl";
import { ThemeToggle } from "./ThemeToggle";
import {
  BirdhouseIcon, CogIcon, DumbbellIcon, ProfileRingIcon, QuestChestIcon,
  ShieldIcon, StorefrontIcon,
} from "./art/navIcons";
import { api } from "@/lib/api";
import { useUserStore } from "@/store/useUserStore";

// Note: "Lingo" is this clone's own wordmark (see art/Logo.tsx), styled in
// the same bold-rounded-green treatment as the original — the UX patterns
// are what's being recreated here, not the trademarked logo asset itself.
//
// Each item is a small illustrated object in its own fixed colours (see
// art/navIcons.tsx) that never change with selection — selection highlights
// the *row* in blue instead. That's the real behaviour, and it's why the
// items don't carry per-item colour tokens any more.
//
// Full list (also used by MobileNav.tsx, which has no room for a "More"
// overflow menu so it flattens everything into one bottom bar). The desktop
// Sidebar below renders everything except Settings inline, then tucks
// Settings + a few static extras behind a "More" popover — matching real
// Duolingo's LEARN/LEADERBOARDS/QUESTS/SHOP/PROFILE + MORE structure.
export const NAV_ITEMS = [
  { href: "/", label: "Aprender", icon: BirdhouseIcon },
  { href: "/practice", label: "Practicar", icon: DumbbellIcon },
  { href: "/leaderboard", label: "Clasificación", icon: ShieldIcon },
  { href: "/quests", label: "Misiones", icon: QuestChestIcon },
  { href: "/shop", label: "Tienda", icon: StorefrontIcon },
  { href: "/profile", label: "Perfil", icon: ProfileRingIcon },
  { href: "/settings", label: "Ajustes", icon: CogIcon },
];

// The selected row, in both navs: pale blue fill, blue rule, blue label.
export const NAV_ACTIVE = "bg-duo-blue/10 border-duo-blue/40 text-duo-blue";

const SIDEBAR_ITEMS = NAV_ITEMS.filter((item) => item.href !== "/settings");

export function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useUserStore((state) => state.user);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreActive = pathname === "/settings";

  return (
    <aside className="hidden md:flex md:w-64 lg:w-72 flex-col border-r border-duo-swan h-screen sticky top-0 px-4 py-6 shrink-0">
      <Link href="/" className="px-3 mb-8" aria-label="Inicio de Lingo">
        <Logo />
      </Link>
      <nav className="flex flex-col gap-1">
        {SIDEBAR_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-4 px-4 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide border-2 border-transparent transition-colors",
                active ? NAV_ACTIVE : "text-duo-eel hover:bg-duo-snow"
              )}
            >
              <Icon size={26} />
              {label}
            </Link>
          );
        })}

        <div className="relative">
          <button
            onClick={() => setMoreOpen((o) => !o)}
            onBlur={() => setTimeout(() => setMoreOpen(false), 150)}
            className={clsx(
              "w-full flex items-center gap-4 px-4 py-3 rounded-2xl font-bold text-sm uppercase tracking-wide border-2 border-transparent transition-colors",
              moreActive ? NAV_ACTIVE : "text-duo-eel hover:bg-duo-snow"
            )}
          >
            <span className="w-[26px] h-[26px] rounded-full bg-duo-purple flex items-center justify-center shrink-0">
              <MoreHorizontal size={16} strokeWidth={3} className="text-white" />
            </span>
            Más
          </button>

          {moreOpen && <MoreMenu pathname={pathname} isAdmin={user?.role === "admin"} onLogout={async () => { await api.logout().catch(() => undefined); useUserStore.setState({ user: null, error: true }); router.replace("/login"); }} />}
        </div>
      </nav>

      <PromoWidget />
    </aside>
  );
}

function MoreMenu({ pathname, isAdmin, onLogout }: { pathname: string; isAdmin: boolean; onLogout: () => void }) {
  return (
    <div className="absolute left-full ml-2 bottom-0 w-60 bg-duo-card border border-duo-swan rounded-2xl shadow-xl py-2 z-30 animate-pop-in">
      <MoreLink href="#" icon={GraduationCap} label="Prueba de inglés de Lingo" />
      <MoreLink href="#" icon={School} label="Escuelas" />
      {isAdmin && <MoreLink href="/admin" icon={GraduationCap} label="Administración" active={pathname.startsWith("/admin")} />}
      <div className="my-1 border-t border-duo-swan" />
      <ThemeToggle />
      <MoreLink href="/settings" icon={CogIcon} label="Ajustes" active={pathname === "/settings"} />
      <MoreLink href="#" icon={HelpCircle} label="Ayuda" />
      <button onMouseDown={(event) => event.preventDefault()} onClick={onLogout} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-bold text-duo-eel hover:bg-duo-snow"><LogOut size={18} className="text-duo-wolf" />Cerrar sesión</button>
    </div>
  );
}

function MoreLink({ href, icon: Icon, label, active }: { href: string; icon: any; label: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={clsx(
        "flex items-center gap-3 px-4 py-2.5 text-sm font-bold",
        active ? "text-duo-green" : "text-duo-eel hover:bg-duo-snow"
      )}
    >
      <Icon size={18} className="text-duo-wolf" />
      {label}
    </Link>
  );
}

// Real Duolingo's sidebar pins a cross-promo widget (their chess app) at the
// bottom. This is a generic in-brand stand-in, not a copy of that specific
// promo — Coming Soon per this clone's usual placeholder convention.
function PromoWidget() {
  return (
    <div className="mt-auto border border-duo-swan rounded-2xl p-4 text-center">
      <DuoOwl size={52} className="mx-auto mb-1" />
      <p className="font-extrabold text-sm text-duo-eel leading-snug mb-1">¿Quieres aprender más rápido?</p>
      <p className="text-xs text-duo-wolf mb-3">¡Con Lingo es fácil!</p>
      <Link href="/practice" className="block w-full border-2 border-duo-blue text-duo-blue font-extrabold text-xs uppercase tracking-wide rounded-2xl py-2">
        Repasar lecciones
      </Link>
    </div>
  );
}
