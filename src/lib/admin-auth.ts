import { auth } from "@/auth";

/** Xác thực quyền ADMIN cho API. */
export async function getAdminApi() {
  const session = await auth();
  if (!session?.user) return { ok: false as const, status: 401, error: "Chưa đăng nhập" };
  if (session.user.role !== "ADMIN") return { ok: false as const, status: 403, error: "Chỉ admin" };
  return { ok: true as const, user: session.user };
}
