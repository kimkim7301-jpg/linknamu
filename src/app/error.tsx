"use client";

import { page, secondaryButton } from "@/components/ui";

export default function ErrorPage() {
  return (
    <main className={`${page} justify-center text-center`}>
      <h1 className="text-xl font-bold">화면을 불러오지 못했습니다</h1>
      <button onClick={() => window.location.reload()} className={secondaryButton}>
        다시 시도
      </button>
    </main>
  );
}
