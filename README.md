# 링크나무

여러 링크를 한 페이지에 모아 공유하는 서비스. 요구사항은 `prd.md`를 본다.

## 시작하기

1. `npm install`
2. Supabase에서 프로젝트를 만든다.
3. 대시보드의 SQL Editor에서 `supabase/migrations/`의 SQL 파일을 이름 순서대로 하나씩 실행한다.
4. Authentication의 URL 설정에서 Redirect URLs에 `http://localhost:3000/auth/confirm`을 추가한다. (가입 인증 메일용)
5. `.env.example`을 `.env.local`로 복사하고 프로젝트 URL과 publishable key를 넣는다.
6. `npm run dev`를 실행하고 http://localhost:3000 을 연다.
