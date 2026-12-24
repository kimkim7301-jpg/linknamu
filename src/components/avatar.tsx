import Image from "next/image";

export function Avatar({ url, name }: { url: string | null; name: string }) {
  if (!url) {
    return (
      <div
        aria-hidden
        className="mx-auto flex size-24 items-center justify-center rounded-full border border-neutral-400 bg-neutral-100 text-3xl"
      >
        {Array.from(name)[0] ?? ""}
      </div>
    );
  }
  return (
    <Image
      src={url}
      alt={`${name} 프로필 사진`}
      width={96}
      height={96}
      unoptimized
      className="mx-auto size-24 rounded-full object-cover"
    />
  );
}
