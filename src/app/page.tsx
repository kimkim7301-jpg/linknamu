import { Avatar } from "@/components/avatar";

// TODO: 보여 주기용 더미 값이다. 실제 내용으로 바꾼다.
// 사진은 public 폴더에 넣고 photo에 "/파일이름"을 적는다.
const profile = {
  photo: "/profile-placeholder.svg",
  name: "홍길동",
  bio: "한 줄 소개가 들어갈 자리입니다.",
  links: [
    { title: "GitHub", url: "https://github.com" },
    { title: "LinkedIn", url: "https://www.linkedin.com" },
    { title: "Blog", url: "https://example.com" },
  ],
};

// 유리 질감: 뒤 배경이 은은하게 비치는 반투명 면
const glassCard =
  "flex min-h-16 w-full items-center justify-center rounded-3xl border border-white/70 bg-white/45 px-6 py-4 text-center font-medium break-words shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_8px_24px_-12px_rgb(92_56_38/0.25)] backdrop-blur-xl backdrop-saturate-150 transition duration-300 ease-out hover:bg-white/65 motion-safe:hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4a332a]";

export default function Home() {
  return (
    <div className="flex flex-1 justify-center text-[#3d2b24] sm:items-center">
      <Backdrop />
      <main className="flex w-full max-w-lg flex-col px-7 pt-16 pb-10 sm:px-10 sm:py-20">
        <div className="mx-auto rounded-full border border-white/70 bg-white/45 p-1.5 shadow-[0_12px_32px_-12px_rgb(92_56_38/0.35)]">
          <Avatar url={profile.photo} name={profile.name} />
        </div>
        <div className="mt-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight break-words">{profile.name}</h1>
          <p className="mt-2 leading-relaxed break-keep text-[#5c443a]">{profile.bio}</p>
        </div>
        <ul className="mt-10 flex flex-col gap-5">
          {profile.links.map((link) => (
            <li key={link.title}>
              <a href={link.url} className={glassCard}>
                {link.title}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-14 text-center text-sm text-[#5c443a]">링크나무</p>
      </main>
    </div>
  );
}

// 유리 카드 뒤로 비칠 따뜻한 색 배경. 장식이라 스크린 리더에서는 숨긴다.
function Backdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-b from-[#f8e3d2] to-[#edc9b0]"
    >
      <div className="absolute -top-40 -left-48 size-[34rem] rounded-full opacity-60 bg-[radial-gradient(closest-side,#f6b98f,transparent)] sm:-left-40 sm:size-[56rem]" />
      <div className="absolute top-1/4 -right-64 size-[34rem] rounded-full opacity-60 bg-[radial-gradient(closest-side,#b9c4a0,transparent)] sm:-right-32 sm:size-[56rem]" />
      <div className="absolute -bottom-64 -left-40 size-[34rem] rounded-full opacity-60 bg-[radial-gradient(closest-side,#e59a7c,transparent)] sm:left-[12%] sm:size-[56rem]" />
    </div>
  );
}
