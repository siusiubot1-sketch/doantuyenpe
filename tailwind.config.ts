import type { Config } from "tailwindcss";

/**
 * DESIGN SYSTEM — "Ngon" 2026
 * --------------------------------------------------------------
 * Triết lý: ấm áp – ngon miệng – hiện đại – nhiều khoảng trắng.
 * Màu chủ đạo: Coral/Cam (brand) gợi cảm giác thèm ăn.
 * Accent phụ: Xanh lá tươi (mint) cho trạng thái "tươi/healthy/đang mở".
 * Toàn bộ token màu khai báo bằng biến CSS HSL trong globals.css
 * để dark mode chỉ cần đổi giá trị biến (không đụng class).
 */
const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.25rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        // Brand coral/cam — màu thương hiệu chính
        brand: {
          DEFAULT: "hsl(var(--brand))",
          foreground: "hsl(var(--brand-foreground))",
          50: "hsl(14 100% 97%)",
          100: "hsl(13 100% 94%)",
          200: "hsl(13 100% 87%)",
          300: "hsl(12 100% 78%)",
          400: "hsl(12 96% 68%)",
          500: "hsl(12 90% 60%)",
          600: "hsl(11 83% 52%)",
          700: "hsl(10 78% 44%)",
          800: "hsl(10 70% 37%)",
          900: "hsl(11 62% 31%)",
        },
        // Accent xanh lá tươi — "tươi / đang mở / thành công"
        mint: {
          DEFAULT: "hsl(var(--mint))",
          foreground: "hsl(var(--mint-foreground))",
          50: "hsl(150 60% 96%)",
          100: "hsl(149 60% 90%)",
          300: "hsl(150 55% 70%)",
          500: "hsl(152 60% 44%)",
          600: "hsl(153 64% 36%)",
          700: "hsl(154 66% 28%)",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Màu trạng thái đơn hàng (dùng cho badge tracking)
        warning: { DEFAULT: "hsl(38 92% 50%)", foreground: "hsl(38 92% 12%)" },
        success: { DEFAULT: "hsl(152 60% 44%)", foreground: "hsl(0 0% 100%)" },
      },
      borderRadius: {
        // Bo góc lớn theo xu hướng 2026
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 8px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 16px)",
      },
      fontFamily: {
        // Be Vietnam Pro: hỗ trợ tiếng Việt tốt, dùng cho tiêu đề & body
        sans: ["var(--font-be-vietnam)", "var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-be-vietnam)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        // Shadow mềm, nhiều lớp — cảm giác "nổi nhẹ"
        soft: "0 1px 2px rgba(16,24,40,0.04), 0 4px 12px rgba(16,24,40,0.06)",
        "soft-md": "0 2px 6px rgba(16,24,40,0.06), 0 12px 28px rgba(16,24,40,0.10)",
        "soft-lg": "0 8px 24px rgba(16,24,40,0.08), 0 24px 56px rgba(16,24,40,0.12)",
        brand: "0 8px 24px hsl(12 90% 60% / 0.35)",
        glass: "inset 0 1px 0 0 rgba(255,255,255,0.4), 0 8px 32px rgba(16,24,40,0.12)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, hsl(12 96% 64%) 0%, hsl(8 88% 56%) 100%)",
        "brand-soft": "linear-gradient(135deg, hsl(14 100% 96%) 0%, hsl(28 100% 95%) 100%)",
        "mesh-warm":
          "radial-gradient(at 0% 0%, hsl(14 100% 92% / 0.8) 0px, transparent 50%), radial-gradient(at 100% 0%, hsl(36 100% 90% / 0.7) 0px, transparent 50%), radial-gradient(at 50% 100%, hsl(150 60% 92% / 0.5) 0px, transparent 50%)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "cart-bounce": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.25)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in-up": "fade-in-up 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
        "scale-in": "scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        shimmer: "shimmer 1.6s infinite",
        float: "float 4s ease-in-out infinite",
        "cart-bounce": "cart-bounce 0.45s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
