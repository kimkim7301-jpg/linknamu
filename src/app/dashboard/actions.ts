"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import type { FormState } from "@/lib/types";
import { normalizeUrl } from "@/lib/validation";

// 소유자 확인은 아래의 user_id 조건과 DB의 RLS에서 모두 한다.
const FAILED = "저장하지 못했습니다. 다시 시도해 주세요.";

export async function saveLink(input: {
  id?: string;
  title: string;
  url: string;
}): Promise<FormState> {
  const { supabase, userId } = await requireUser();
  const title = String(input.title).trim();
  const url = normalizeUrl(String(input.url));
  if (!title || title.length > 100) return { error: "제목은 1~100자로 입력해 주세요." };
  if (!url) return { error: "http 또는 https로 시작하는 주소를 입력해 주세요." };

  if (input.id) {
    const { data, error } = await supabase
      .from("links")
      .update({ title, url })
      .eq("id", input.id)
      .eq("user_id", userId)
      .select("id");
    if (error || !data.length) return { error: FAILED };
  } else {
    const { data: last, error: readError } = await supabase
      .from("links")
      .select("position")
      .eq("user_id", userId)
      .order("position", { ascending: false })
      .limit(1);
    if (readError) return { error: FAILED };
    const { error } = await supabase
      .from("links")
      .insert({ user_id: userId, title, url, position: (last[0]?.position ?? 0) + 1 });
    if (error) return { error: FAILED };
  }
  revalidatePath("/dashboard");
  return {};
}

export async function setLinkVisible(id: string, visible: boolean): Promise<FormState> {
  const { supabase, userId } = await requireUser();
  const { data, error } = await supabase
    .from("links")
    .update({ is_visible: visible === true })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");
  if (error || !data.length) return { error: FAILED };
  revalidatePath("/dashboard");
  return {};
}

export async function deleteLink(id: string): Promise<FormState> {
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("links")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) return { error: "삭제하지 못했습니다. 다시 시도해 주세요." };
  revalidatePath("/dashboard");
  return {};
}

export async function reorderLinks(ids: string[]): Promise<FormState> {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("reorder_links", { link_ids: ids });
  if (error) return { error: "순서를 저장하지 못했습니다. 다시 시도해 주세요." };
  revalidatePath("/dashboard");
  return {};
}

export async function saveProfile(_: FormState, form: FormData): Promise<FormState> {
  const { supabase, userId } = await requireUser();
  const display_name = String(form.get("display_name") ?? "").trim();
  const bio = String(form.get("bio") ?? "").trim();
  const values = { display_name, bio };
  if (!display_name || display_name.length > 50) {
    return { error: "이름은 1~50자로 입력해 주세요.", values };
  }
  if (bio.length > 200) return { error: "소개는 200자까지 쓸 수 있습니다.", values };

  const { error } = await supabase
    .from("profiles")
    .update({ display_name, bio })
    .eq("id", userId);
  if (error) return { error: FAILED, values };
  revalidatePath("/dashboard/profile");
  return { message: "저장했습니다.", values };
}

/** 브라우저가 Storage에 올린 사진을 프로필에 연결하고 이전 사진을 지운다. */
export async function saveAvatar(path: string): Promise<FormState> {
  const { supabase, userId } = await requireUser();
  const [folder, name, ...rest] = String(path).split("/");
  if (folder !== userId || !name || rest.length) return { error: FAILED };

  const bucket = supabase.storage.from("avatars");
  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: bucket.getPublicUrl(path).data.publicUrl })
    .eq("id", userId);
  if (error) return { error: FAILED };

  // 정리에 실패해도 새 사진은 이미 저장되었으므로 오류로 보지 않는다.
  const { data: files } = await bucket.list(userId);
  const old = (files ?? []).filter((f) => f.name !== name).map((f) => `${userId}/${f.name}`);
  if (old.length) await bucket.remove(old);
  revalidatePath("/dashboard/profile");
  return {};
}
