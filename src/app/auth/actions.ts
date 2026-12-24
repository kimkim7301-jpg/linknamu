"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { FormState } from "@/lib/types";
import { usernameError } from "@/lib/validation";

const NOT_CONFIGURED =
  "Supabase가 아직 연결되지 않았습니다. README의 시작하기를 따라 .env.local을 설정하세요.";

const text = (form: FormData, name: string) => String(form.get(name) ?? "");

export async function checkUsername(input: string): Promise<FormState> {
  const username = String(input).trim().toLowerCase();
  const invalid = usernameError(username);
  if (invalid) return { error: invalid };
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED };

  const { data, error } = await createPublicClient()
    .from("profiles")
    .select("id")
    .eq("username", username)
    .maybeSingle();
  if (error) return { error: "이름을 확인하지 못했습니다. 다시 시도해 주세요." };
  return data
    ? { error: "이미 사용 중인 이름입니다." }
    : { message: "사용할 수 있는 이름입니다." };
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").trim();
  const password = text(form, "password");
  const username = text(form, "username").trim().toLowerCase();
  const values = { email, username };

  if (!email.includes("@")) return { error: "이메일을 확인해 주세요.", values };
  if (password.length < 8) {
    return { error: "비밀번호는 8자 이상이어야 합니다.", values };
  }
  const check = await checkUsername(username);
  if (check.error) return { error: check.error, values };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username },
      emailRedirectTo: origin ? `${origin}/auth/confirm` : undefined,
    },
  });

  if (error) {
    const messages: Record<string, string> = {
      user_already_exists: "이미 가입한 이메일입니다.",
      weak_password: "더 안전한 비밀번호를 사용해 주세요.",
      email_address_invalid: "사용할 수 없는 이메일입니다.",
      over_email_send_rate_limit: "요청이 많습니다. 잠시 후 다시 시도해 주세요.",
    };
    return {
      error: messages[error.code ?? ""] ?? "가입하지 못했습니다. 다시 시도해 주세요.",
      values,
    };
  }
  if (!data.session) {
    return { message: "인증 메일을 보냈습니다. 메일의 링크를 눌러 가입을 마쳐 주세요." };
  }
  redirect("/dashboard");
}

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").trim();
  const values = { email };
  if (!isSupabaseConfigured) return { error: NOT_CONFIGURED, values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: text(form, "password"),
  });
  if (error) {
    const messages: Record<string, string> = {
      invalid_credentials: "이메일 또는 비밀번호가 맞지 않습니다.",
      email_not_confirmed: "이메일 인증을 먼저 마쳐 주세요.",
    };
    return {
      error: messages[error.code ?? ""] ?? "로그인하지 못했습니다. 다시 시도해 주세요.",
      values,
    };
  }
  redirect("/dashboard");
}

export async function logOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/");
}
