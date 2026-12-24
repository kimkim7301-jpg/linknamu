"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/dashboard", label: "링크" },
  { href: "/dashboard/profile", label: "프로필" },
];

export function DashboardTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="관리 메뉴" className="flex border-b border-neutral-400">
      {tabs.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex-1 py-2.5 text-center ${active ? "border-b-2 border-neutral-800 font-bold" : "text-neutral-600"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
