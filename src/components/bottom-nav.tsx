"use client";

import { Scale, ScanLine, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useMacroMateStore } from "@/store/use-macromate-store";

export function BottomNav() {
  const pathname = usePathname();
  const hydrated = useMacroMateStore((s) => s._hasHydrated);
  const compareCount = useMacroMateStore((s) => s.compareItems.length);
  const pocketCount = useMacroMateStore((s) =>
    s.pocketItems.reduce((sum, item) => sum + item.quantity, 0)
  );

  const navItems = [
    { href: "/", label: "Quét Kệ", icon: ScanLine, count: 0 },
    { href: "/compare", label: "So Kèo", icon: Scale, count: compareCount },
    { href: "/pocket", label: "Ví Đi Chợ", icon: Wallet, count: pocketCount },
  ];

  return (
    <header className="border-b border-[#e2e5f1] bg-white">
      <div className="mx-auto flex min-h-15 max-w-[76rem] items-center justify-between gap-3 px-4 sm:min-h-19 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-full">
          <Image src="/macromate-logo.png" alt="" width={44} height={44} priority className="size-9 rounded-xl sm:size-11" />
          <span className="text-xl font-black tracking-[-0.055em] sm:text-2xl">MacroMate<span className="text-[var(--accent)]">.</span></span>
        </Link>
        <span className="order-2 rounded-full border border-[#efd7e6] bg-[#fff0f8] px-2.5 py-1 text-xs font-extrabold text-[#9e005a]">
          MoMo
        </span>
        <nav
          aria-label="Điều hướng chính"
          className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-1.5 border-t border-[#e5e7f4] bg-white/95 px-2 pt-1.5 backdrop-blur-sm sm:static sm:mx-auto sm:flex sm:items-center sm:gap-1 sm:rounded-full sm:border-0 sm:bg-[#f5f4ef] sm:p-1"
        >
          {navItems.map(({ href, label, icon: Icon, count }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center justify-center gap-1.5 rounded-full px-1 text-[11px] font-bold transition sm:gap-2 sm:px-3.5 sm:text-sm",
                  active
                    ? "bg-[#fff0e5] text-[var(--accent)]"
                    : "text-[#4e5347] hover:bg-[#eeeae2]"
                )}
              >
                <Icon aria-hidden="true" className="size-[17px] shrink-0" />
                <span>{label}</span>
                {hydrated && count > 0 && (
                  <span className={cn(
                    "rounded-full px-1 text-[10px] tabular-nums",
                    active ? "bg-[#f8dfce]" : "bg-[#fff0e5] text-[var(--accent)]"
                  )}>
                    {count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
