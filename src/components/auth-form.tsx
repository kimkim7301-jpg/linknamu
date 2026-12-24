"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { checkUsername, logIn, signUp } from "@/app/auth/actions";
import type { FormState } from "@/lib/types";
import { input, primaryButton } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const [state, action, pending] = useActionState<FormState, FormData>(
    isSignup ? signUp : logIn,
    {},
  );
  const [nameCheck, setNameCheck] = useState<FormState>({});
  const [, startCheck] = useTransition();

  return (
    <form action={action} className="flex flex-col gap-4">
      <label className="text-sm">
        이메일
        <input
          name="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          required
          defaultValue={state.values?.email}
          className={input}
        />
      </label>
      <label className="text-sm">
        비밀번호
        <input
          name="password"
          type="password"
          placeholder={isSignup ? "비밀번호 입력 (8자 이상)" : "비밀번호 입력"}
          autoComplete={isSignup ? "new-password" : "current-password"}
          required
          minLength={isSignup ? 8 : undefined}
          className={input}
        />
      </label>
      {isSignup && (
        <div>
          <label className="text-sm">
            사용자 이름
            <span className="relative block">
            <span aria-hidden className="absolute inset-y-0 left-3 mt-1 flex items-center text-base text-neutral-600">/</span>
            <input
              name="username"
              placeholder="username"
              autoComplete="username"
              autoCapitalize="none"
              required
              maxLength={30}
              defaultValue={state.values?.username}
              aria-describedby="username-help"
              onChange={() => setNameCheck({})}
              onBlur={(e) => {
                const value = e.target.value;
                if (value) startCheck(async () => setNameCheck(await checkUsername(value)));
              }}
              className={`${input} pl-6`}
            />
            </span>
          </label>
          <p
            id="username-help"
            aria-live="polite"
            className={`mt-1 text-sm ${nameCheck.error ? "text-red-700" : "text-neutral-600"}`}
          >
            {nameCheck.error ?? nameCheck.message ?? "영문 소문자, 숫자, 밑줄 3~30자"}
          </p>
        </div>
      )}
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm">{state.message}</p>}
      <button disabled={pending} className={primaryButton}>
        {isSignup ? "가입하기" : "로그인"}
      </button>
      <p className="text-center text-sm text-neutral-600">
        {isSignup ? "이미 계정이 있나요? " : "아직 계정이 없나요? "}
        <Link href={isSignup ? "/login" : "/signup"} className="underline">
          {isSignup ? "로그인" : "가입하기"}
        </Link>
      </p>
    </form>
  );
}
