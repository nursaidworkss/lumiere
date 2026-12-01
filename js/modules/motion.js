/* =========================================================
   Финальные движения, привязанные к прокрутке (scrub).
   Правило: только transform и opacity — их браузер анимирует
   дешевле всего, без перерисовки страницы.
   При «уменьшить движение» модуль ничего не делает.
   ========================================================= */

export function initMotion({ gsap, ScrollTrigger, reduced }) {
  if (!gsap || !ScrollTrigger || reduced) return;

  // ---------- Первый экран гаснет: свет «уходит», наступает рассвет ----------
  const hero = document.querySelector(".hero");
  if (hero) {
    gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.5 } })
      .to(hero.querySelector(".hero__photo picture"), { scale: 1.06, ease: "none" }, 0)
      .to(hero.querySelector(".hero__photo"), { opacity: 0.25, ease: "none" }, 0)
      .to(hero.querySelector(".hero__content"), { yPercent: -8, opacity: 0.2, ease: "none" }, 0);
  }

  // ---------- Глубина: фото коллажей плывут с разной скоростью ----------
  // depth — на сколько пикселей фото смещается за проход через экран.
  // Двигаем <figure> целиком, чтобы не мешать анимации раскрытия фото (reveal.js).
  const mm = gsap.matchMedia();
  mm.add({ wide: "(min-width: 768px)", narrow: "(max-width: 767px)" }, (ctx) => {
    const k = ctx.conditions.wide ? 1 : 0.4; // на телефоне — заметно слабее
    const layers = [
      [".philosophy__photo", 90],
      [".experience__a", 60],
      [".experience__b", 120],
      [".experience__c", 40],
      [".experience__d", 140],
      [".chef__photo", 70],
      [".chef__wide", 30],
    ];
    layers.forEach(([sel, depth]) => {
      const el = document.querySelector(sel);
      if (!el) return;
      gsap.fromTo(el, { y: depth * k * 0.5 }, {
        y: -depth * k * 0.5, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.8 },
      });
    });
  });
}
