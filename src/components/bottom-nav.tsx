"use client";

import { Scale, ScanLine, Wallet } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";

export function BottomNav() {
  const pathname = usePathname();
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const compareCount = useMacroMateStore((s) => s.compareItems.length);
  const pocketCount = useMacroMateStore((s) =>
    s.pocketItems.reduce((sum, i) => sum + i.quantity, 0)
  );

  const navItems = [
    {
      href: "/",
      label: "Quét Kệ",
      icon: ScanLine,
      badge: 0,
    },
    {
      href: "/compare",
      label: "So Kèo",
      icon: Scale,
      badge: hydrated ? compareCount : 0,
    },
    {
      href: "/pocket",
      label: "Ví Đi Chợ",
      icon: Wallet,
      badge: hydrated ? pocketCount : 0,
    },
  ];

  return (
    <nav className="pb-safe sticky bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 pt-1.5 backdrop-blur-md">
      <div className="grid grid-cols-3 gap-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-h-[48px] flex-col items-center justify-center rounded-2xl py-2 text-xs font-bold transition",
                active
                  ? "bg-pink-50 text-[#a50064]"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#d82d8b] px-1 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
