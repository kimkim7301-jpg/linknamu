import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { page } from "@/components/ui";

export const metadata: Metadata = { title: "로그인 | 링크나무" };

export default function LoginPage() {
  return (
    <main className={page}>
      <Link href="/" className="text-xl font-bold">링크나무</Link>
      <h1 className="text-lg">로그인</h1>
      <AuthForm mode="login" />
    </main>
  );
}
