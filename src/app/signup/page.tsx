import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { page } from "@/components/ui";

export const metadata: Metadata = { title: "회원가입 | 링크나무" };

export default function SignupPage() {
  return (
    <main className={page}>
      <Link href="/" className="text-xl font-bold">링크나무</Link>
      <h1 className="text-lg">회원가입</h1>
      <AuthForm mode="signup" />
    </main>
  );
}
