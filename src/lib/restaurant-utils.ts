import { haversineKm, type LatLng } from "@/lib/pricing";

/**
 * Vị trí giao hàng mặc định (trung tâm Quận 1, TP.HCM).
 * Phase 3 sẽ thay bằng vị trí thật của khách (geolocation / địa chỉ đã chọn).
 */
export const DEFAULT_LOCATION: LatLng = { lat: 10.7743, lng: 106.7038 };

interface OpeningHourLike {
  dayOfWeek: number;
  openTime: string; // "HH:mm"
  closeTime: string;
  isClosed: boolean;
}

/** Phút trong ngày từ chuỗi "HH:mm". */
function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Nhà hàng có đang mở cửa không (theo giờ hiện tại).
 * @param now Thời điểm kiểm tra (mặc định hiện tại).
 */
export function isOpenNow(hours: OpeningHourLike[], now = new Date()): boolean {
  const day = now.getDay(); // 0 = CN
  const today = hours.find((h) => h.dayOfWeek === day);
  if (!today || today.isClosed) return false;

  const cur = now.getHours() * 60 + now.getMinutes();
  const open = toMinutes(today.openTime);
  const close = toMinutes(today.closeTime);
  // Hỗ trợ ca qua nửa đêm (vd 18:00 - 02:00)
  if (close <= open) return cur >= open || cur < close;
  return cur >= open && cur < close;
}

/** Khoảng cách (km) từ vị trí khách tới nhà hàng. */
export function distanceTo(
  restaurant: { lat: number; lng: number },
  from: LatLng = DEFAULT_LOCATION
): number {
  return haversineKm(from, { lat: restaurant.lat, lng: restaurant.lng });
}

/** Ước tính thời gian giao (phút): chuẩn bị + di chuyển (~3 phút/km). */
export function deliveryEtaMin(prepMin: number, distanceKm: number): number {
  return Math.round(prepMin + distanceKm * 3 + 5);
}
