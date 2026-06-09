import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

/**
 * Tạo (nếu chưa có) một tài khoản tài xế demo dùng chung, trả về Rider.
 * Dùng khi đơn chuyển sang "Đang giao" để minh hoạ theo dõi realtime.
 */
export async function ensureDemoRider() {
  const email = "rider-demo@ngon.vn";
  const user = await db.user.findUnique({ where: { email }, include: { rider: true } });
  if (user?.rider) return user.rider;

  if (user && !user.rider) {
    return db.rider.create({
      data: { userId: user.id, vehiclePlate: "59-X1 234.56", phone: "0909123456", ratingAvg: 4.8 },
    });
  }

  const passwordHash = await bcrypt.hash("123456", 10);
  const created = await db.user.create({
    data: {
      email,
      name: "Trần Văn Tài",
      role: "RIDER",
      passwordHash,
      rider: { create: { vehiclePlate: "59-X1 234.56", phone: "0909123456", ratingAvg: 4.8 } },
    },
    include: { rider: true },
  });
  return created.rider!;
}

/** Đặt vị trí tài xế ở khoảng giữa nhà hàng và điểm giao. */
export async function placeRiderMidway(
  riderId: string,
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) {
  await db.rider.update({
    where: { id: riderId },
    data: { isOnline: true, currentLat: (a.lat + b.lat) / 2, currentLng: (a.lng + b.lng) / 2 },
  });
}
