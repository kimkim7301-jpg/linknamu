import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// 클릭 수를 올리고 등록된 주소로 보낸다. 없거나 숨긴 링크는 404.
export async function GET(_: NextRequest, { params }: RouteContext<"/go/[id]">) {
  const { id } = await params;
  if (UUID.test(id)) {
    const { data, error } = await createPublicClient().rpc("record_click", {
      link_id: id,
    });
    if (error) return new NextResponse("잠시 후 다시 시도해 주세요.", { status: 502 });
    if (typeof data === "string") {
      return NextResponse.redirect(data, {
        status: 302,
        headers: { "Cache-Control": "no-store" },
      });
    }
  }
  return new NextResponse("링크를 찾을 수 없습니다.", { status: 404 });
}
