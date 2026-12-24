// DB의 profiles.username 제약과 같은 규칙이다. 한쪽을 바꾸면 다른 쪽도 바꾼다.
const USERNAME = /^[a-z0-9_]{3,30}$/;
const RESERVED = new Set([
  "admin", "api", "auth", "dashboard", "help", "login", "logout",
  "profile", "settings", "signup", "support",
]);

export const isUsernameFormat = (value: string) => USERNAME.test(value);

export function usernameError(value: string): string | null {
  if (!isUsernameFormat(value)) {
    return "사용자 이름은 영문 소문자, 숫자, 밑줄로 3~30자여야 합니다.";
  }
  if (RESERVED.has(value)) return "사용할 수 없는 이름입니다.";
  return null;
}

/** http/https 주소만 통과시킨다. 앞부분이 없으면 https://를 붙인다. */
export function normalizeUrl(input: string): string | null {
  const value = input.trim();
  if (!value) return null;
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href.length <= 2048 ? url.href : null;
  } catch {
    return null;
  }
}
