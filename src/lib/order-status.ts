import type { OrderStatus } from "@prisma/client";

/** Nhãn + màu badge cho từng trạng thái đơn. */
export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; emoji: string; badge: "warning" | "default" | "success" | "destructive" | "secondary" }
> = {
  PENDING: { label: "Chờ xác nhận", emoji: "🕒", badge: "warning" },
  CONFIRMED: { label: "Đã xác nhận", emoji: "✅", badge: "default" },
  PREPARING: { label: "Đang nấu", emoji: "👨‍🍳", badge: "default" },
  READY: { label: "Sẵn sàng giao", emoji: "📦", badge: "default" },
  DELIVERING: { label: "Đang giao", emoji: "🛵", badge: "default" },
  COMPLETED: { label: "Hoàn tất", emoji: "🎉", badge: "success" },
  CANCELLED: { label: "Đã huỷ", emoji: "❌", badge: "destructive" },
};

/** Luồng trạng thái chính (không gồm CANCELLED) — dùng cho thanh tiến trình. */
export const STATUS_FLOW: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "DELIVERING",
  "COMPLETED",
];

/** Vị trí (0-based) của trạng thái trong luồng. -1 nếu đã huỷ/không có. */
export function statusStep(status: OrderStatus): number {
  if (status === "READY") return STATUS_FLOW.indexOf("PREPARING");
  return STATUS_FLOW.indexOf(status);
}
