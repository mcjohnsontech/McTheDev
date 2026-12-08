/* ==========================================================================
   main.js — progressive enhancement only. The page works fully without JS.
   1. Mobile nav toggle       (open/close, Esc, close on link click)
   2. Header border on scroll (passive listener, rAF-throttled)
   3. Active nav link         (IntersectionObserver, no scroll math)
   4. Footer year
   5. Pixel pile hop
   6. Retry demo
   ========================================================================== */
(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  const links = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];

  // 1. Mobile nav
  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };
  if (toggle && nav) {
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    links.forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
  }

  // 2. Header border once the page scrolls
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    });
  };
  if (header) { window.addEventListener("scroll", onScroll, { passive: true }); onScroll(); }

  // 3. Highlight the nav link for the section in view
  if ("IntersectionObserver" in window && links.length) {
    const byId = new Map(links.map((a) => [a.hash.slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.removeAttribute("aria-current"));
        byId.get(entry.target.id)?.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    byId.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  // 4. Keep the copyright year current
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  // 5. Click a piece of the pile and it hops
  document.querySelectorAll(".pile button").forEach((b) => {
    b.addEventListener("click", () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      b.firstElementChild.animate(
        [{ transform: "none" }, { transform: "translateY(-110px) rotate(180deg)", easing: "ease-in" }, { transform: "rotate(360deg)" }],
        { duration: 700, easing: "ease-out" });
    });
  });

  // 6. Retry demo: requests go up, receipts stay at one
  const sent = document.querySelector("[data-sent]");
  const log = document.querySelector("[data-log]");
  let n = 1;
  document.querySelector("[data-retry]")?.addEventListener("click", () => {
    n += 1;
    sent.textContent = n;
    log.textContent = n > 9
      ? `Request ${n}: still the same receipt. You can stop now.`
      : `Request ${n}: same key, so the original receipt came back.`;
  });
})();
