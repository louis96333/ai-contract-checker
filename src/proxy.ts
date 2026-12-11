import { NextResponse, type NextRequest } from "next/server";
import { decrypt, SESSION_COOKIE } from "@/lib/session";

// 樂觀檢查：只驗 cookie 簽章，不查資料庫。真正的權限檢查在 DAL / API 內
const AUTH_PAGES = ["/login", "/signup"];
const PUBLIC_PAGES = ["/", ...AUTH_PAGES];
const HOME_FOR_MEMBERS = "/upload";

export default async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const session = await decrypt(req.cookies.get(SESSION_COOKIE)?.value);
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (!session && !PUBLIC_PAGES.includes(pathname)) {
    const url = new URL("/login", req.nextUrl);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (session && isAuthPage) {
    return NextResponse.redirect(new URL(HOME_FOR_MEMBERS, req.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  // API 自己回 401；靜態資源不需要檢查
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
