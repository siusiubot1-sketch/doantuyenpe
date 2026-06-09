import { z } from "zod";

export const variantSchema = z.object({
  name: z.string().min(1),
  priceDelta: z.coerce.number().int(),
  isDefault: z.boolean().default(false),
});

export const optionGroupSchema = z.object({
  name: z.string().min(1),
  minSelect: z.coerce.number().int().min(0).default(0),
  maxSelect: z.coerce.number().int().min(1).default(1),
  options: z
    .array(z.object({ name: z.string().min(1), priceDelta: z.coerce.number().int().default(0) }))
    .default([]),
});

/** Schema tạo món (đầy đủ). */
export const menuItemSchema = z.object({
  name: z.string().min(1, "Nhập tên món"),
  description: z.string().optional().or(z.literal("")),
  image: z.string().url("URL ảnh không hợp lệ").optional().or(z.literal("")),
  basePrice: z.coerce.number().int().nonnegative("Giá không hợp lệ"),
  groupId: z.string().optional().nullable(),
  isAvailable: z.boolean().default(true),
  isBestSeller: z.boolean().default(false),
  variants: z.array(variantSchema).default([]),
  optionGroups: z.array(optionGroupSchema).default([]),
});

/** Schema cập nhật món (mọi field tuỳ chọn). */
export const menuItemPatchSchema = menuItemSchema.partial();

export type MenuItemInput = z.infer<typeof menuItemSchema>;
