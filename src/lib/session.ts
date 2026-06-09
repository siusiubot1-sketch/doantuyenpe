import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Lấy user hiện tại (server). Trả null nếu chưa đăng nhập. */
export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

/** Bắt buộc đăng nhập — nếu chưa thì chuyển tới trang đăng nhập. */
export async function requireUser(callbackUrl = "/") {
  const user = await getCurrentUser();
  if (!user) redirect(`/dang-nhap?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}

/** Bắt buộc đúng role — sai role thì về trang chủ. */
export async function requireRole(roles: string[], callbackUrl = "/") {
  const user = await requireUser(callbackUrl);
  if (!roles.includes(user.role)) redirect("/");
  return user;
}
