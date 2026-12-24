import Link from "next/link";
import { CopyAddress } from "@/components/copy-address";
import { LinkManager } from "@/components/link-manager";
import { secondaryButton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import type { ManagedLink } from "@/lib/types";

export default async function LinksPage() {
  const { supabase, userId } = await requireUser();
  const [profile, links, clicks] = await Promise.all([
    supabase.from("profiles").select("username").eq("id", userId).single(),
    supabase
      .from("links")
      .select("id, title, url, is_visible")
      .eq("user_id", userId)
      .order("position")
      .order("created_at"),
    supabase.rpc("my_link_clicks"),
  ]);
  const error = profile.error ?? links.error ?? clicks.error;
  if (error) throw new Error(error.message);

  const counts = new Map<string, number>(
    (clicks.data as { link_id: string; click_count: number }[]).map((row) => [
      row.link_id,
      row.click_count,
    ]),
  );
  const items: ManagedLink[] = links.data!.map((link) => ({
    ...link,
    clicks: counts.get(link.id) ?? 0,
  }));
  const username: string = profile.data!.username;

  return (
    <>
      <CopyAddress username={username} />
      <LinkManager links={items} />
      <Link href={`/${username}`} prefetch={false} className={secondaryButton}>
        공개 페이지 보기
      </Link>
    </>
  );
}
