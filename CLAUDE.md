@AGENTS.md

# 링크나무 (linknamu)

여러 링크를 한 페이지에 모아 `/{username}` 주소 하나로 공유하는 서비스.

요구사항은 `prd.md`에 있다. 기능을 만들기 전에 먼저 읽는다.

## 현재 상태

- 스택: Next.js(App Router) + TypeScript + Tailwind CSS + Supabase
- MVP 기능(가입/로그인, 링크 관리, 프로필, 공개 페이지, 클릭 수)이 구현되어 있다. 로그인은 이메일과 비밀번호 방식이다.
- 화면 구성은 `wireframe.png`를 따른다.
- `prd.md`의 **[가정]** 표시와 9번 "미정 사항"은 확정된 내용이 아니다.

## 작업 규칙

- `prd.md` 4번의 MVP "포함" 항목만 구현한다. "제외" 항목은 요청이 있을 때만 다룬다.
- 요구사항이 바뀌면 `prd.md`도 함께 고친다.
- 화면 문구와 문서는 한국어로 쓴다.

## 꼭 지킬 제약

- 링크 URL은 `http`와 `https`만 허용하고 서버에서 검증한다.
- 프로필과 링크를 수정할 때는 서버에서 소유자인지 확인한다.
- 사용자 이름은 중복과 예약어(`admin`, `login` 등)를 막는다.
- 숨긴 링크는 공개 페이지의 화면과 응답 데이터 모두에 포함하지 않는다.

## 구조

- `src/app/dashboard/`: 관리 화면과 서버 액션. 모든 액션은 `requireUser()`로 시작한다.
- `src/app/[username]/`: 공개 페이지. `src/lib/supabase/public.ts`(로그인 정보 없음)로 조회한다.
- `src/app/go/[id]/`: 클릭 수를 올리고 링크 주소로 보낸다.
- `src/lib/validation.ts`: 사용자 이름과 URL 검증
- `src/lib/supabase/server.ts`: 서버용 클라이언트, `client.ts`: 브라우저용 클라이언트
- `src/proxy.ts`: 로그인 세션 갱신 (권한 확인용이 아님)
- `supabase/migrations/`: DB 스키마와 접근 권한(RLS). 이미 적용한 파일은 고치지 말고 새 파일을 추가한다.
- `click_count`는 직접 조회할 수 없다. `record_click`, `my_link_clicks` 함수를 쓴다.
- 최상위 경로를 추가하면 예약어에도 추가한다. `src/lib/validation.ts`와 DB의 `profiles.username` 제약 두 곳이다.

## 명령어

- 개발 서버: `npm run dev`
- 린트: `npm run lint`
- 타입 검사: `npx tsc --noEmit`
- 빌드: `npm run build`
