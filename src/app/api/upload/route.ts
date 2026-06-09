import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * POST /api/upload — upload ảnh lên object storage S3-compatible.
 * Khi CHƯA cấu hình S3 (env trống), trả về hướng dẫn dùng URL ảnh trực tiếp
 * để vẫn thao tác được mà không cần hạ tầng lưu trữ.
 *
 * TODO(khi có S3): dùng @aws-sdk/client-s3 PutObject rồi trả publicUrl.
 */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || !["RESTAURANT", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ error: "Không có quyền" }, { status: 403 });
  }

  const configured =
    !!process.env.S3_ENDPOINT && !!process.env.S3_BUCKET && !!process.env.S3_ACCESS_KEY_ID;

  if (!configured) {
    return NextResponse.json(
      {
        error:
          "Lưu trữ ảnh (S3) chưa được cấu hình. Tạm thời hãy dán URL ảnh trực tiếp (vd từ Unsplash).",
      },
      { status: 501 }
    );
  }

  // Khi đã cấu hình S3: nhận file và đẩy lên bucket.
  // (Phần ký + PutObject sẽ thêm khi tích hợp thật.)
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file) return NextResponse.json({ error: "Thiếu file" }, { status: 400 });

  return NextResponse.json(
    { error: "Tích hợp S3 PutObject sẽ được bổ sung khi có thông tin bucket." },
    { status: 501 }
  );
}
