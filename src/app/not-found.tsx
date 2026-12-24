import Link from "next/link";
import { page, secondaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <main className={`${page} justify-center text-center`}>
      <h1 className="text-xl font-bold">페이지를 찾을 수 없습니다</h1>
      <Link href="/" className={secondaryButton}>처음으로</Link>
    </main>
  );
}
