import type { PaymentMethod } from "@prisma/client";
import Stripe from "stripe";

/**
 * Tầng thanh toán — trừu tượng hoá để dễ thêm cổng VN.
 * Stripe là mặc định; MoMo/VNPay/ZaloPay để sẵn adapter, bật khi cấu hình env.
 */
export interface CheckoutArgs {
  order: { id: string; code: string; total: number };
  customerEmail?: string | null;
  successUrl: string;
  cancelUrl: string;
}

export interface CheckoutResult {
  /** URL chuyển hướng tới cổng (nếu thanh toán online). Bỏ trống = không cần redirect (COD). */
  redirectUrl?: string;
  /** Tham chiếu giao dịch ở cổng. */
  providerRef?: string;
}

export interface PaymentProvider {
  method: PaymentMethod;
  isConfigured(): boolean;
  createCheckout(args: CheckoutArgs): Promise<CheckoutResult>;
}

/** COD — không cần cổng, xác nhận ngay. */
const codProvider: PaymentProvider = {
  method: "COD",
  isConfigured: () => true,
  async createCheckout() {
    return {};
  },
};

/** Stripe (zero-decimal: VND không nhân 100). */
const stripeProvider: PaymentProvider = {
  method: "STRIPE",
  isConfigured: () => !!process.env.STRIPE_SECRET_KEY,
  async createCheckout({ order, customerEmail, successUrl, cancelUrl }) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("Chưa cấu hình STRIPE_SECRET_KEY");
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: customerEmail ?? undefined,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "vnd",
            unit_amount: order.total,
            product_data: { name: `Đơn hàng ${order.code} · Tuyên Food` },
          },
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { orderId: order.id, orderCode: order.code },
    });
    return { redirectUrl: session.url ?? undefined, providerRef: session.id };
  },
};

/** Tạo adapter stub cho cổng VN — bật khi có đủ env. */
function vnStub(method: PaymentMethod, requiredEnv: string[]): PaymentProvider {
  return {
    method,
    isConfigured: () => requiredEnv.every((k) => !!process.env[k]),
    async createCheckout() {
      // TODO(Phase mở rộng): ký request + gọi API cổng tương ứng.
      throw new Error(
        `Cổng ${method} chưa được cấu hình. Cần các biến: ${requiredEnv.join(", ")}.`
      );
    },
  };
}

const providers: Record<PaymentMethod, PaymentProvider> = {
  COD: codProvider,
  STRIPE: stripeProvider,
  MOMO: vnStub("MOMO", ["MOMO_PARTNER_CODE", "MOMO_ACCESS_KEY", "MOMO_SECRET_KEY"]),
  VNPAY: vnStub("VNPAY", ["VNPAY_TMN_CODE", "VNPAY_HASH_SECRET"]),
  ZALOPAY: vnStub("ZALOPAY", ["ZALOPAY_APP_ID", "ZALOPAY_KEY1", "ZALOPAY_KEY2"]),
};

export function getPaymentProvider(method: PaymentMethod): PaymentProvider {
  return providers[method];
}

/** Danh sách phương thức + trạng thái cấu hình (cho UI checkout). */
export function paymentMethodsStatus() {
  return (Object.keys(providers) as PaymentMethod[]).map((m) => ({
    method: m,
    configured: providers[m].isConfigured(),
  }));
}
