import { z } from "zod";

/** Schema validate đăng nhập (zod). */
export const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
});

/** Schema validate đăng ký. */
export const registerSchema = z
  .object({
    name: z.string().min(2, "Vui lòng nhập tên"),
    email: z.string().email("Email không hợp lệ"),
    phone: z
      .string()
      .regex(/^(0|\+84)\d{9}$/, "Số điện thoại không hợp lệ")
      .optional()
      .or(z.literal("")),
    password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Mật khẩu nhập lại không khớp",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
