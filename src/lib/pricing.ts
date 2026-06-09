/**
 * PRICING — Logic tính phí ship & tổng giỏ hàng (thuần, dễ test).
 * Tách riêng khỏi UI/DB để unit test và tái sử dụng ở cả client lẫn server.
 */

/** Tọa độ địa lý. */
export interface LatLng {
  lat: number;
  lng: number;
}

/** Cấu hình phí ship của một nhà hàng. */
export interface ShippingConfig {
  /** Phí cơ bản (mở cửa), vd 15.000đ. */
  baseFee: number;
  /** Số km đầu được tính trong phí cơ bản. */
  baseDistanceKm: number;
  /** Phí cộng thêm mỗi km vượt quá baseDistanceKm. */
  perKmFee: number;
  /** Bán kính giao tối đa (km). Ngoài bán kính -> không giao. */
  maxRadiusKm: number;
  /** Ngưỡng đơn hàng được miễn phí ship (tùy chọn). */
  freeShipThreshold?: number;
}

export const DEFAULT_SHIPPING: ShippingConfig = {
  baseFee: 15000,
  baseDistanceKm: 2,
  perKmFee: 5000,
  maxRadiusKm: 10,
  freeShipThreshold: 200000,
};

/**
 * Khoảng cách đường chim bay (Haversine) giữa 2 tọa độ, trả về km.
 * Dùng để ước tính nhanh khi chưa gọi Mapbox/Google Directions.
 */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371; // bán kính Trái Đất (km)
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export interface ShippingResult {
  /** Có giao tới địa chỉ này không (trong bán kính). */
  deliverable: boolean;
  distanceKm: number;
  /** Phí ship cuối cùng (đã áp dụng miễn phí nếu đạt ngưỡng). */
  fee: number;
  /** Phí ship gốc trước khi miễn phí (để hiển thị gạch ngang). */
  rawFee: number;
  freeShipApplied: boolean;
}

/**
 * Tính phí ship theo khoảng cách.
 * @param distanceKm Khoảng cách (km) — có thể từ Haversine hoặc Directions API.
 * @param subtotal   Tạm tính giỏ hàng (để xét miễn phí ship).
 */
export function calcShippingFee(
  distanceKm: number,
  config: ShippingConfig = DEFAULT_SHIPPING,
  subtotal = 0
): ShippingResult {
  const distance = Math.max(0, distanceKm);

  if (distance > config.maxRadiusKm) {
    return {
      deliverable: false,
      distanceKm: distance,
      fee: 0,
      rawFee: 0,
      freeShipApplied: false,
    };
  }

  const extraKm = Math.max(0, distance - config.baseDistanceKm);
  // Làm tròn lên 0,5km để minh bạch với khách
  const billableExtra = Math.ceil(extraKm * 2) / 2;
  const rawFee = Math.round(config.baseFee + billableExtra * config.perKmFee);

  const freeShipApplied =
    config.freeShipThreshold !== undefined &&
    subtotal >= config.freeShipThreshold;

  return {
    deliverable: true,
    distanceKm: distance,
    rawFee,
    fee: freeShipApplied ? 0 : rawFee,
    freeShipApplied,
  };
}

/** Một dòng trong giỏ (đã gộp biến thể + topping vào đơn giá). */
export interface CartLine {
  unitPrice: number; // giá 1 món sau khi cộng biến thể + topping
  quantity: number;
}

/** Mã giảm giá áp dụng cho giỏ. */
export interface Coupon {
  type: "PERCENT" | "FIXED";
  value: number; // % (0-100) hoặc số tiền VND
  /** Giảm tối đa (với PERCENT). */
  maxDiscount?: number;
  /** Đơn tối thiểu để áp mã. */
  minOrder?: number;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponApplied: boolean;
}

/**
 * Tính tổng giỏ hàng: tạm tính -> giảm giá -> + phí ship -> tổng.
 */
export function calcCartTotals(
  lines: CartLine[],
  shippingFee = 0,
  coupon?: Coupon
): CartTotals {
  const subtotal = lines.reduce(
    (sum, l) => sum + Math.max(0, l.unitPrice) * Math.max(0, l.quantity),
    0
  );

  let discount = 0;
  let couponApplied = false;

  if (coupon && (coupon.minOrder === undefined || subtotal >= coupon.minOrder)) {
    if (coupon.type === "PERCENT") {
      discount = Math.round((subtotal * coupon.value) / 100);
      if (coupon.maxDiscount !== undefined) {
        discount = Math.min(discount, coupon.maxDiscount);
      }
    } else {
      discount = coupon.value;
    }
    // Không cho giảm vượt quá tạm tính
    discount = Math.min(discount, subtotal);
    couponApplied = discount > 0;
  }

  const total = Math.max(0, subtotal - discount) + Math.max(0, shippingFee);

  return { subtotal, discount, shippingFee, total, couponApplied };
}
