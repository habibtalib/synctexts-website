// Side-effect script. ClientRouter re-executes this inline script on every
// client-side navigation, so global listeners are registered once (guarded by
// window.__stAnimInit) and per-page work runs on each astro:page-load.
(() => {
  if (window.__stAnimInit) return;
  window.__stAnimInit = true;

  // Element refs are refreshed on each page load (the DOM may be swapped)
  let nav = null;
  let mouseGlow = null;
  let observer = null;

  // 1. Navbar Scroll Effect
  const onScroll = () => {
    if (!nav) return;
    if (window.scrollY > 20) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // 2. Mouse Glow Effect (desktop fine pointers only, GPU-composited, respects reduced motion)
  const allowGlow =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (allowGlow) {
    let rafId = 0;
    let lastX = -999;
    let lastY = -999;

    document.addEventListener(
      'mousemove',
      (e) => {
        if (!mouseGlow) return;
        lastX = e.clientX;
        lastY = e.clientY;
        if (!rafId) {
          rafId = requestAnimationFrame(() => {
            rafId = 0;
            if (!mouseGlow) return;
            mouseGlow.style.opacity = '1';
            mouseGlow.style.transform = `translate3d(${lastX - 200}px, ${lastY - 200}px, 0)`;
          });
        }
      },
      { passive: true },
    );

    document.addEventListener('mouseleave', () => {
      if (mouseGlow) mouseGlow.style.opacity = '0';
    });
  }

  document.addEventListener('astro:page-load', () => {
    nav = document.querySelector('.glass-nav');
    mouseGlow = document.querySelector('.mouse-glow');

    // Apply immediately in case page loads scrolled
    onScroll();

    // 3. Intersection Observer for Scroll Animations
    if (observer) observer.disconnect();

    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    };

    const pageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.style.getPropertyValue('--delay');
          if (delay) {
            entry.target.style.transitionDelay = delay;
          }
          entry.target.classList.add('active');
          pageObserver.unobserve(entry.target);
        }
      });
    }, observerOptions);
    observer = pageObserver;

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el) => pageObserver.observe(el));

    // Contact form handling moved to src/scripts/contact-form.ts (real API submission)
  });
})();
