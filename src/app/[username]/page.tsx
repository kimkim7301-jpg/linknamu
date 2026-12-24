import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { page, secondaryButton } from "@/components/ui";
import { createPublicClient } from "@/lib/supabase/public";
import type { Profile, PublicLink } from "@/lib/types";
import { isUsernameFormat } from "@/lib/validation";

const getProfile = cache(async (input: string): Promise<Profile | null> => {
  const username = input.toLowerCase();
  if (!isUsernameFormat(username)) return null;
  const { data, error } = await createPublicClient()
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url")
    .eq("username", username)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
});

export async function generateMetadata({
  params,
}: PageProps<"/[username]">): Promise<Metadata> {
  const profile = await getProfile((await params).username);
  if (!profile) return { title: "링크나무" };
  return {
    title: `${profile.display_name || profile.username} | 링크나무`,
    description: profile.bio || undefined,
  };
}

export default function PublicPage({ params }: PageProps<"/[username]">) {
  return (
    <main className={page}>
      <Suspense fallback={<p className="text-center">불러오는 중</p>}>
        <PublicProfile params={params} />
      </Suspense>
    </main>
  );
}

async function PublicProfile({ params }: { params: Promise<{ username: string }> }) {
  const profile = await getProfile((await params).username);
  if (!profile) notFound();

  const { data, error } = await createPublicClient()
    .from("links")
    .select("id, title")
    .eq("user_id", profile.id)
    .eq("is_visible", true)
    .order("position")
    .order("created_at");
  if (error) throw new Error(error.message);
  const links: PublicLink[] = data;
  const name = profile.display_name || profile.username;

  return (
    <>
      <Avatar url={profile.avatar_url} name={name} />
      <div className="text-center">
        <h1 className="text-xl font-bold break-words">{name}</h1>
        {profile.bio && (
          <p className="mt-1 break-words whitespace-pre-line text-neutral-600">{profile.bio}</p>
        )}
      </div>
      <ul className="mt-2 flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.id}>
            <a href={`/go/${link.id}`} rel="nofollow" className={`${secondaryButton} min-h-14 break-words`}>
              {link.title}
            </a>
          </li>
        ))}
      </ul>
      {links.length === 0 && (
        <p className="text-center text-neutral-600">아직 등록된 링크가 없습니다.</p>
      )}
    </>
  );
}
