/**
 * Hiệu ứng "bay vào giỏ" — nhân bản ảnh món bay từ vị trí bấm tới icon giỏ hàng.
 * Dùng DOM thuần để mượt và không phụ thuộc layout React.
 * Header gắn id="cart-anchor" cho nút giỏ và lắng nghe sự kiện "cart:bump" để nảy badge.
 */
export function flyToCart(sourceEl: HTMLElement | null, imageUrl?: string | null) {
  if (typeof window === "undefined") return;

  const target = document.getElementById("cart-anchor");
  // Luôn báo cho header nảy badge, kể cả khi không chạy animation bay
  const bump = () => window.dispatchEvent(new CustomEvent("cart:bump"));

  if (!sourceEl || !target || !imageUrl) {
    bump();
    return;
  }

  const from = sourceEl.getBoundingClientRect();
  const to = target.getBoundingClientRect();

  const ghost = document.createElement("img");
  ghost.src = imageUrl;
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left + from.width / 2 - 28}px`,
    top: `${from.top + from.height / 2 - 28}px`,
    width: "56px",
    height: "56px",
    objectFit: "cover",
    borderRadius: "16px",
    zIndex: "9999",
    pointerEvents: "none",
    boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
    transition: "transform 0.7s cubic-bezier(0.16,1,0.3,1), opacity 0.7s ease",
    willChange: "transform, opacity",
  } as CSSStyleDeclaration);
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);

  requestAnimationFrame(() => {
    ghost.style.transform = `translate(${dx}px, ${dy}px) scale(0.15)`;
    ghost.style.opacity = "0.2";
  });

  window.setTimeout(() => {
    ghost.remove();
    bump();
  }, 700);
}
