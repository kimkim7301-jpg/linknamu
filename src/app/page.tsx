import { Avatar } from "@/components/avatar";
import { secondaryButton } from "@/components/ui";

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

export default function Home() {
  return (
    <div className="flex flex-1 justify-center sm:items-center sm:bg-neutral-100 sm:py-10">
      <main className="flex w-full flex-col gap-3.5 bg-white px-6 pt-14 pb-8 sm:min-h-[760px] sm:w-[360px] sm:rounded-3xl sm:border-2 sm:border-neutral-800">
        <Avatar url={profile.photo} name={profile.name} />
        <div className="text-center">
          <h1 className="text-xl font-bold">{profile.name}</h1>
          <p className="mt-1.5 text-sm text-neutral-600">{profile.bio}</p>
        </div>
        <ul className="mt-2.5 flex flex-col gap-3.5">
          {profile.links.map((link) => (
            <li key={link.title}>
              <a href={link.url} className={`${secondaryButton} min-h-14 hover:bg-neutral-100`}>
                {link.title}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-auto text-center text-sm text-neutral-600">링크나무</p>
      </main>
    </div>
  );
}
