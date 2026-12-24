"use client";

import { useRef, useState, useTransition, type PointerEvent } from "react";
import { deleteLink, reorderLinks, saveLink, setLinkVisible } from "@/app/dashboard/actions";
import type { FormState, ManagedLink } from "@/lib/types";
import { input, primaryButton, secondaryButton } from "./ui";

function move(list: ManagedLink[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export function LinkManager({ links: saved }: { links: ManagedLink[] }) {
  const [links, setLinks] = useState(saved);
  const [previous, setPrevious] = useState(saved);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLUListElement>(null);

  // 서버에서 새 목록이 오면 화면 상태를 맞춘다.
  if (saved !== previous) {
    setPrevious(saved);
    setLinks(saved);
  }

  // 화면을 먼저 바꾸고, 저장에 실패하면 되돌린다.
  function apply(next: ManagedLink[], action: () => Promise<FormState>) {
    setLinks(next);
    setError("");
    startTransition(async () => {
      const result = await action().catch(() => ({
        error: "저장하지 못했습니다. 다시 시도해 주세요.",
      }));
      if (result.error) {
        setLinks(saved);
        setError(result.error);
      }
    });
  }

  const saveOrder = (next: ManagedLink[]) =>
    apply(next, () => reorderLinks(next.map((link) => link.id)));

  function startDrag(event: PointerEvent, id: string) {
    if (pending || event.button !== 0) return;
    event.preventDefault();
    let current = links;

    const onMove = (e: globalThis.PointerEvent) => {
      const rows = Array.from(listRef.current?.children ?? []);
      const to = rows.findIndex((row) => {
        const box = row.getBoundingClientRect();
        return e.clientY >= box.top && e.clientY <= box.bottom;
      });
      const from = current.findIndex((link) => link.id === id);
      if (to < 0 || to === from) return;
      current = move(current, from, to);
      setLinks(current);
    };
    const finish = (save: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      if (!save) setLinks(links);
      else if (current !== links) saveOrder(current);
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  }

  return (
    <section aria-label="링크 목록" className="flex flex-col gap-3">
      {editing === "new" ? (
        <LinkForm onClose={() => setEditing(null)} />
      ) : (
        <button onClick={() => setEditing("new")} className={primaryButton}>링크 추가</button>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <ul ref={listRef} className="flex flex-col gap-3">
        {links.map((link, index) => (
          <li key={link.id}>
            {editing === link.id ? (
              <LinkForm link={link} onClose={() => setEditing(null)} />
            ) : (
              <div
                className={`flex gap-2 rounded-lg border border-neutral-400 py-3 pr-3 ${link.is_visible ? "" : "border-dashed text-neutral-600"}`}
              >
                <button
                  aria-label={`${link.title} 순서 바꾸기. 위아래 화살표 키로 옮깁니다.`}
                  onPointerDown={(e) => startDrag(e, link.id)}
                  onKeyDown={(e) => {
                    const to = index + (e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0);
                    if (to === index) return;
                    e.preventDefault();
                    if (!pending && to >= 0 && to < links.length) saveOrder(move(links, index, to));
                  }}
                  className="w-10 shrink-0 cursor-grab touch-none text-lg select-none"
                >
                  ☰
                </button>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="min-w-0 font-bold break-words">
                      {link.title}
                      {!link.is_visible && " (숨김)"}
                    </p>
                    <button
                      role="switch"
                      aria-checked={link.is_visible}
                      aria-label={`${link.title} 공개`}
                      disabled={pending}
                      onClick={() =>
                        apply(
                          links.map((l) =>
                            l.id === link.id ? { ...l, is_visible: !l.is_visible } : l,
                          ),
                          () => setLinkVisible(link.id, !link.is_visible),
                        )
                      }
                      className={`flex h-6 w-11 shrink-0 items-center rounded-full border border-neutral-700 px-0.5 ${link.is_visible ? "justify-end bg-neutral-800" : "bg-white"}`}
                    >
                      <span
                        className={`size-4 rounded-full ${link.is_visible ? "bg-white" : "bg-neutral-600"}`}
                      />
                    </button>
                  </div>
                  <p className="truncate text-sm text-neutral-600">{link.url}</p>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span>클릭 {link.clicks.toLocaleString("ko-KR")}회</span>
                    <span className="flex gap-3">
                      <button
                        aria-label={`${link.title} 수정`}
                        onClick={() => setEditing(link.id)}
                        className="py-1 underline"
                      >
                        수정
                      </button>
                      <button
                        aria-label={`${link.title} 삭제`}
                        disabled={pending}
                        onClick={() => {
                          if (!window.confirm(`"${link.title}" 링크를 삭제할까요? 클릭 수도 함께 사라집니다.`)) return;
                          apply(links.filter((l) => l.id !== link.id), () => deleteLink(link.id));
                        }}
                        className="py-1 underline"
                      >
                        삭제
                      </button>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {links.length === 0 && editing !== "new" && (
        <p className="text-sm text-neutral-600">첫 링크를 추가해 보세요.</p>
      )}
      {links.length > 1 && (
        <p className="text-sm text-neutral-600">왼쪽 손잡이를 끌어 순서를 바꿉니다.</p>
      )}
    </section>
  );
}

function LinkForm({ link, onClose }: { link?: ManagedLink; onClose: () => void }) {
  const [title, setTitle] = useState(link?.title ?? "");
  const [url, setUrl] = useState(link?.url ?? "");
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await saveLink({ id: link?.id, title, url }).catch(() => ({
            error: "저장하지 못했습니다. 다시 시도해 주세요.",
          }));
          if (result.error) setError(result.error);
          else onClose();
        });
      }}
      className="flex flex-col gap-3 rounded-lg border border-neutral-800 p-3"
    >
      <label className="text-sm">
        제목
        <input autoFocus required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
      </label>
      <label className="text-sm">
        주소
        <input required inputMode="url" autoCapitalize="none" value={url} onChange={(e) => setUrl(e.target.value)} className={input} />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onClose} className={secondaryButton}>취소</button>
        <button disabled={pending} className={primaryButton}>저장</button>
      </div>
    </form>
  );
}
