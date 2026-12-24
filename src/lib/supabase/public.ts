import { createClient } from "@supabase/supabase-js";
import { requireSupabaseEnv } from "./env";

// 로그인 정보를 쓰지 않는 공개 조회용. 소유자가 봐도 방문자와 같은 결과가 나온다.
export function createPublicClient() {
  const { url, key } = requireSupabaseEnv();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
