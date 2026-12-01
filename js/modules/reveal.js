/* =========================================================
   Появление при прокрутке.
   data-reveal        — блок мягко поднимается и проявляется
   data-reveal-lines  — строки заголовка выезжают из-под маски по очереди
   data-reveal-photo  — фото «освещается»: круг света раскрывает кадр
   ========================================================= */

export function initReveal({ gsap, ScrollTrigger, reduced }) {
  if (!gsap || !ScrollTrigger || reduced) return; // без анимаций всё просто видно

  const once = (el, vars) => gsap.from(el, { ...vars, scrollTrigger: { trigger: el, start: "top 86%", once: true } });

  // блоки
  document.querySelectorAll("[data-reveal]").forEach((el) => {
    // блоки внутри первого экрана анимирует hero.js
    if (el.closest(".hero")) return;
    once(el, { y: 28, opacity: 0, duration: 1.1, ease: "expo.out" });
  });

  // заголовки по строкам
  document.querySelectorAll("[data-reveal-lines]").forEach((el) => {
    gsap.from(el.querySelectorAll(".line > span"), {
      yPercent: 105, duration: 1.2, ease: "expo.out", stagger: 0.1,
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
  });

  // фото: круг света из центра + лёгкое приближение
  document.querySelectorAll("[data-reveal-photo]").forEach((fig) => {
    const box = fig.querySelector(".photo") || fig;
    const img = box.querySelector("img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 88%", once: true } });
    tl.fromTo(box, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", duration: 1.6, ease: "power2.inOut", clearProps: "clipPath" });
    if (img) tl.from(img, { scale: 1.12, duration: 2, ease: "power2.out", clearProps: "transform" }, 0);
  });
}
