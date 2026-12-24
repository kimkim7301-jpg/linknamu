import Link from "next/link";
import { ProfileForm } from "@/components/profile-form";
import { secondaryButton } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import type { Profile } from "@/lib/types";

export default async function ProfilePage() {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url")
    .eq("id", userId)
    .single();
  if (error) throw new Error(error.message);
  const profile: Profile = data;

  return (
    <>
      <ProfileForm profile={profile} />
      <Link href={`/${profile.username}`} prefetch={false} className={secondaryButton}>
        공개 페이지 보기
      </Link>
    </>
  );
}
