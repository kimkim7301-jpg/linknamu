"use client";

import { useActionState, useState, useTransition } from "react";
import { saveAvatar, saveProfile } from "@/app/dashboard/actions";
import { createClient } from "@/lib/supabase/client";
import type { FormState, Profile } from "@/lib/types";
import { Avatar } from "./avatar";
import { input, primaryButton } from "./ui";

// Storage의 avatars 버킷 설정과 같은 제한이다.
const EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};
const MAX_BYTES = 2 * 1024 * 1024;

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProfile, {});
  const [avatarError, setAvatarError] = useState("");
  const [uploading, startUpload] = useTransition();

  function upload(file: File) {
    const extension = EXTENSIONS[file.type];
    if (!extension) return setAvatarError("PNG, JPG, WebP 사진만 올릴 수 있습니다.");
    if (file.size > MAX_BYTES) return setAvatarError("사진은 2MB까지 올릴 수 있습니다.");
    setAvatarError("");
    startUpload(async () => {
      try {
        const path = `${profile.id}/${crypto.randomUUID()}.${extension}`;
        const { error } = await createClient()
          .storage.from("avatars")
          .upload(path, file, { contentType: file.type });
        if (error) throw error;
        const result = await saveAvatar(path);
        if (result.error) setAvatarError(result.error);
      } catch {
        setAvatarError("사진을 올리지 못했습니다. 다시 시도해 주세요.");
      }
    });
  }

  return (
    <>
      <div className="text-center">
        <Avatar url={profile.avatar_url} name={profile.display_name || profile.username} />
        <label className="mt-2 inline-block cursor-pointer text-sm underline focus-within:outline-2">
          {uploading ? "올리는 중" : "사진 변경"}
          <input
            type="file"
            accept={Object.keys(EXTENSIONS).join(",")}
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) upload(file);
            }}
            className="sr-only"
          />
        </label>
        {avatarError && <p role="alert" className="text-sm text-red-700">{avatarError}</p>}
      </div>
      <form action={action} className="flex flex-col gap-4">
        <label className="text-sm">
          이름
          <input
            name="display_name"
            required
            maxLength={50}
            defaultValue={state.values?.display_name ?? profile.display_name}
            className={input}
          />
        </label>
        <label className="text-sm">
          소개
          <textarea
            name="bio"
            rows={3}
            maxLength={200}
            defaultValue={state.values?.bio ?? profile.bio}
            className={input}
          />
        </label>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        {state.message && <p role="status" className="text-sm">{state.message}</p>}
        <button disabled={pending} className={primaryButton}>저장</button>
      </form>
    </>
  );
}
