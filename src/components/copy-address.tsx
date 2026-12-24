"use client";

import { useState } from "react";

export function CopyAddress({ username }: { username: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    const address = `${window.location.origin}/${username}`;
    try {
      await navigator.clipboard.writeText(address);
      setStatus("복사했습니다.");
    } catch {
      setStatus(`복사하지 못했습니다. 직접 복사해 주세요: ${address}`);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 break-all">/{username}</span>
        <button onClick={copy} className="shrink-0 py-2 text-sm underline">주소 복사</button>
      </div>
      <p role="status" className="text-sm break-all text-neutral-600">{status}</p>
    </div>
  );
}
