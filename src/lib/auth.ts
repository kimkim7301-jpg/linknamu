import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";

/** 로그인한 사용자를 확인한다. 로그인하지 않았으면 로그인 화면으로 보낸다. */
export async function requireUser() {
  // 세션 확인은 현재 시각을 읽으므로 미리 렌더링하지 않고 실제 요청을 기다린다.
  await connection();
  if (!isSupabaseConfigured) redirect("/login");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/login");
  return { supabase, userId: data.claims.sub };
}
