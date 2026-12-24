export function launchFlyToCart(
  sourceEl: HTMLElement | null,
  emoji: string,
  onLand?: () => void,
): void {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const cartEl =
    typeof document !== 'undefined'
      ? (document.querySelector('[data-testid="header-cart-btn"]') as HTMLElement | null)
      : null;

  if (reducedMotion || !sourceEl || !cartEl || typeof sourceEl.animate !== 'function') {
    onLand?.();
    return;
  }

  const from = sourceEl.getBoundingClientRect();
  const to = cartEl.getBoundingClientRect();
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const endX = to.left + to.width / 2;
  const endY = to.top + to.height / 2;

  const flyer = document.createElement('div');
  flyer.textContent = emoji || '🛒';
  flyer.setAttribute('aria-hidden', 'true');
  flyer.style.position = 'fixed';
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  flyer.style.transform = 'translate(-50%, -50%)';
  flyer.style.fontSize = '20px';
  flyer.style.zIndex = '9999';
  flyer.style.pointerEvents = 'none';
  document.body.appendChild(flyer);

  const dx = endX - startX;
  const dy = endY - startY;
  const arcLift = Math.min(-45, dy * 0.4 - 40);

  const anim = flyer.animate(
    [
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
      {
        transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${arcLift}px)) scale(1.25)`,
        opacity: 0.95,
        offset: 0.5,
      },
      {
        transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.5)`,
        opacity: 0.2,
      },
    ],
    {
      duration: 480,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
  );

  anim.onfinish = () => {
    flyer.remove();
    onLand?.();
  };
  anim.oncancel = () => {
    flyer.remove();
  };
}
