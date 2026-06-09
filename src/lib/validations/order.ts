import { z } from "zod";

/** Địa chỉ giao hàng. */
export const addressSchema = z.object({
  label: z.string().min(1).default("Nhà"),
  recipient: z.string().min(2, "Nhập tên người nhận"),
  phone: z.string().regex(/^(0|\+84)\d{9}$/, "Số điện thoại không hợp lệ"),
  line: z.string().min(3, "Nhập số nhà, tên đường"),
  ward: z.string().optional().or(z.literal("")),
  district: z.string().min(1, "Chọn quận/huyện"),
  city: z.string().min(1).default("TP.HCM"),
  note: z.string().optional().or(z.literal("")),
  lat: z.number(),
  lng: z.number(),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

/** Một dòng món khi đặt hàng (giá đơn vị do client gửi, server vẫn kiểm tra lại). */
export const orderItemSchema = z.object({
  menuItemId: z.string().min(1),
  name: z.string().min(1),
  unitPrice: z.number().int().nonnegative(),
  quantity: z.number().int().positive().max(99),
  variantName: z.string().optional(),
  optionNames: z.array(z.string()).default([]),
  note: z.string().optional(),
});

export const paymentMethodSchema = z.enum(["COD", "STRIPE", "MOMO", "VNPAY", "ZALOPAY"]);

/** Payload tạo đơn hàng. */
export const createOrderSchema = z.object({
  restaurantId: z.string().min(1),
  addressId: z.string().min(1, "Chọn địa chỉ giao hàng"),
  items: z.array(orderItemSchema).min(1, "Giỏ hàng trống"),
  paymentMethod: paymentMethodSchema,
  couponCode: z.string().optional(),
  driverNote: z.string().optional(),
  scheduledFor: z.string().datetime().optional(), // ISO; bỏ trống = giao ngay
});
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
