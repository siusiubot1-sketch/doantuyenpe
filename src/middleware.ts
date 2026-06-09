import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

/**
 * Middleware phân quyền theo role (chạy ở Edge).
 * Dùng authConfig "nhẹ" (không Prisma) — chỉ đọc role từ JWT.
 */
const { auth } = NextAuth(authConfig);

// Quy tắc: prefix đường dẫn -> các role được phép truy cập
const ROLE_RULES: { prefix: string; roles: string[] }[] = [
  { prefix: "/admin", roles: ["ADMIN"] },
  { prefix: "/restaurant", roles: ["RESTAURANT", "ADMIN"] },
  { prefix: "/tai-khoan", roles: ["CUSTOMER", "RESTAURANT", "ADMIN", "RIDER"] },
  { prefix: "/checkout", roles: ["CUSTOMER", "RESTAURANT", "ADMIN", "RIDER"] },
  { prefix: "/don-hang", roles: ["CUSTOMER", "RESTAURANT", "ADMIN", "RIDER"] },
];

export default auth((req) => {
  const { nextUrl } = req;
  const role = req.auth?.user?.role;
  const isLoggedIn = !!req.auth;

  const rule = ROLE_RULES.find((r) => nextUrl.pathname.startsWith(r.prefix));
  if (!rule) return NextResponse.next();

  // Chưa đăng nhập -> chuyển tới trang đăng nhập (giữ callback)
  if (!isLoggedIn) {
    const url = new URL("/dang-nhap", nextUrl);
    url.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // Sai role -> trang chủ
  if (role && !rule.roles.includes(role)) {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Bỏ qua static/_next/ảnh/api auth
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
