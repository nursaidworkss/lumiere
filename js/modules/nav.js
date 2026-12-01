/* =========================================================
   Навигация: фон после прокрутки, активный раздел, мобильное меню.
   ========================================================= */

export function initNav() {
  const nav = document.getElementById("nav");
  const burger = document.getElementById("burger");
  const overlay = document.getElementById("menuOverlay");

  // фон шапки появляется, когда ушли с первого экрана
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > window.innerHeight * 0.6);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // мобильное меню
  const setOpen = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    overlay.classList.toggle("is-open", open);
    overlay.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("is-locked", open);
  };
  burger.addEventListener("click", () => setOpen(burger.getAttribute("aria-expanded") !== "true"));
  overlay.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  window.matchMedia("(min-width: 1024px)").addEventListener("change", (e) => e.matches && setOpen(false));

  // подсветка текущего раздела в меню
  const links = [...nav.querySelectorAll(".nav__links a")];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => l.setAttribute("aria-current", String(l.hash === "#" + en.target.id)));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((l) => { const s = document.querySelector(l.hash); if (s) io.observe(s); });
}
