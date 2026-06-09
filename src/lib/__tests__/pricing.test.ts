import { describe, it, expect } from "vitest";
import {
  calcShippingFee,
  calcCartTotals,
  haversineKm,
  DEFAULT_SHIPPING,
  type CartLine,
} from "../pricing";

describe("haversineKm", () => {
  it("trả về ~0 cho cùng một điểm", () => {
    const p = { lat: 10.776, lng: 106.7 };
    expect(haversineKm(p, p)).toBeCloseTo(0, 5);
  });

  it("tính đúng khoảng cách giữa 2 điểm ở TP.HCM (~vài km)", () => {
    // Bến Thành -> Landmark 81 (~ 4-5km đường chim bay)
    const benThanh = { lat: 10.7721, lng: 106.698 };
    const landmark = { lat: 10.7951, lng: 106.7218 };
    const d = haversineKm(benThanh, landmark);
    expect(d).toBeGreaterThan(3);
    expect(d).toBeLessThan(5);
  });
});

describe("calcShippingFee — phí ship theo khoảng cách", () => {
  it("trong bán kính cơ bản (<=2km) chỉ tính phí cơ bản", () => {
    const r = calcShippingFee(1.5, DEFAULT_SHIPPING);
    expect(r.deliverable).toBe(true);
    expect(r.rawFee).toBe(15000);
  });

  it("cộng phí mỗi km vượt quá, làm tròn lên 0,5km", () => {
    // 4.3km -> vượt 2.3km -> làm tròn 2.5km -> 15000 + 2.5*5000 = 27500
    const r = calcShippingFee(4.3, DEFAULT_SHIPPING);
    expect(r.rawFee).toBe(27500);
  });

  it("ngoài bán kính tối đa thì không giao", () => {
    const r = calcShippingFee(12, DEFAULT_SHIPPING);
    expect(r.deliverable).toBe(false);
    expect(r.fee).toBe(0);
  });

  it("miễn phí ship khi đạt ngưỡng đơn tối thiểu", () => {
    const r = calcShippingFee(4.3, DEFAULT_SHIPPING, 250000);
    expect(r.freeShipApplied).toBe(true);
    expect(r.fee).toBe(0);
    expect(r.rawFee).toBe(27500); // vẫn giữ phí gốc để hiển thị gạch ngang
  });

  it("không miễn phí ship khi dưới ngưỡng", () => {
    const r = calcShippingFee(4.3, DEFAULT_SHIPPING, 100000);
    expect(r.freeShipApplied).toBe(false);
    expect(r.fee).toBe(27500);
  });

  it("khoảng cách âm được kẹp về 0", () => {
    const r = calcShippingFee(-5, DEFAULT_SHIPPING);
    expect(r.distanceKm).toBe(0);
    expect(r.rawFee).toBe(15000);
  });
});

describe("calcCartTotals — tính tổng giỏ hàng", () => {
  const lines: CartLine[] = [
    { unitPrice: 45000, quantity: 2 }, // 90.000
    { unitPrice: 30000, quantity: 1 }, // 30.000
  ];

  it("tính tạm tính đúng", () => {
    const t = calcCartTotals(lines);
    expect(t.subtotal).toBe(120000);
    expect(t.total).toBe(120000);
  });

  it("cộng phí ship vào tổng", () => {
    const t = calcCartTotals(lines, 20000);
    expect(t.shippingFee).toBe(20000);
    expect(t.total).toBe(140000);
  });

  it("áp mã giảm theo phần trăm có trần", () => {
    // 20% của 120.000 = 24.000 nhưng trần 15.000
    const t = calcCartTotals(lines, 0, {
      type: "PERCENT",
      value: 20,
      maxDiscount: 15000,
    });
    expect(t.discount).toBe(15000);
    expect(t.total).toBe(105000);
    expect(t.couponApplied).toBe(true);
  });

  it("áp mã giảm số tiền cố định", () => {
    const t = calcCartTotals(lines, 20000, { type: "FIXED", value: 30000 });
    expect(t.discount).toBe(30000);
    expect(t.total).toBe(110000); // 120000 - 30000 + 20000
  });

  it("không áp mã khi chưa đạt đơn tối thiểu", () => {
    const t = calcCartTotals(lines, 0, {
      type: "FIXED",
      value: 30000,
      minOrder: 200000,
    });
    expect(t.discount).toBe(0);
    expect(t.couponApplied).toBe(false);
  });

  it("giảm giá không vượt quá tạm tính", () => {
    const t = calcCartTotals([{ unitPrice: 20000, quantity: 1 }], 0, {
      type: "FIXED",
      value: 50000,
    });
    expect(t.discount).toBe(20000);
    expect(t.total).toBe(0);
  });

  it("bỏ qua số lượng/đơn giá âm", () => {
    const t = calcCartTotals([
      { unitPrice: -10, quantity: 5 },
      { unitPrice: 25000, quantity: -2 },
    ]);
    expect(t.subtotal).toBe(0);
  });
});
