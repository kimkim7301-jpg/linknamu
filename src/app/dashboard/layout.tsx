import type { Metadata } from "next";
import { Suspense } from "react";
import { logOut } from "@/app/auth/actions";
import { DashboardTabs } from "@/components/dashboard-tabs";
import { page } from "@/components/ui";

export const metadata: Metadata = { title: "관리 | 링크나무" };

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <main className={page}>
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">링크나무</h1>
        <form action={logOut}>
          <button className="py-2 text-sm underline">로그아웃</button>
        </form>
      </header>
      <DashboardTabs />
      <Suspense fallback={<p>불러오는 중</p>}>{children}</Suspense>
    </main>
  );
}
