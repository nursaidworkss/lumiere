/* =========================================================
   Первый экран: «включение света» над тарелкой и фонарь за курсором.
   ========================================================= */

export function initHero({ gsap, reduced }) {
  const root = document.documentElement;
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const photo = hero.querySelector(".hero__photo");
  const shade = hero.querySelector(".hero__shade");
  const ray = hero.querySelector(".hero__ray");
  const word = hero.querySelector(".hero__word");
  const accent = word.querySelector(".wordmark__e");
  const lines = hero.querySelectorAll(".hero__lead .line > span");
  const fades = [hero.querySelector(".hero__meta"), hero.querySelector(".hero__actions"), hero.querySelector(".hero__cue"), hero.querySelector(".hero__side"), document.getElementById("nav")];
  // тот же медиа-запрос, что в CSS: вертикальный кадр на весь экран
  const stacked = window.matchMedia("(max-width: 767px), (max-width: 1023px) and (orientation: portrait)");

  // ---------- Интро ----------
  if (!gsap || reduced || !root.classList.contains("is-intro")) {
    root.classList.remove("is-intro");
  } else {
    // Всё ниже выполняется синхронно, в одном кадре — браузер не успеет ничего нарисовать,
    // поэтому снятие класса и установка стартовых значений не дают мигания.
    root.classList.remove("is-intro");
    const finalSpacing = getComputedStyle(word).letterSpacing; // настоящее значение из CSS
    const center = stacked.matches ? "50% 40%" : "53% 50%"; // центр тарелки в кадре
    gsap.set(photo, { clipPath: `circle(0% at ${center})` });
    gsap.set(ray, { scaleY: 0, transformOrigin: "top" });
    gsap.set(word, { opacity: 0, letterSpacing: "0.4em" }); // шире нельзя — буквы выйдут за край экрана
    gsap.set(lines, { yPercent: 105 });
    gsap.set(fades, { opacity: 0 });
    accent.classList.add("is-drawing");

    gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => {
      gsap.set([photo, ray, word, lines, fades], { clearProps: "all" });
      accent.classList.remove("is-drawing");
    } })
      .to(ray, { scaleY: 1, duration: 0.7, ease: "power2.inOut" }, 0)
      .fromTo(photo, { clipPath: `circle(0% at ${center})` }, { clipPath: `circle(120% at ${center})`, duration: 2.2, ease: "power2.inOut" }, 0.35)
      .from(photo.querySelector("img"), { scale: 1.08, duration: 2.6, ease: "power2.out", clearProps: "transform" }, 0.35)
      .to(word, { opacity: 1, letterSpacing: finalSpacing, duration: 1.8 }, 0.9)
      .add(() => accent.classList.add("is-drawn"), 1.6)
      .to(lines, { yPercent: 0, duration: 1.1, stagger: 0.12 }, 1.4)
      .to(fades, { opacity: 1, duration: 1, stagger: 0.08, ease: "power1.out" }, 1.8);
  }

  // ---------- Фонарь ----------
  // Свет следует за курсором с мягким запаздыванием. На тач-устройствах — медленно «дышит» сам.
  if (!shade || !gsap || reduced) return;
  const home = { x: 53, y: 50 }; // центр тарелки
  const light = { ...home };
  const apply = () => { shade.style.setProperty("--lx", light.x + "%"); shade.style.setProperty("--ly", light.y + "%"); };
  apply();

  if (window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (e) => {
      const r = photo.getBoundingClientRect(); // координаты — относительно фото, где лежит затемнение
      gsap.to(light, { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, duration: 1.1, ease: "power3.out", overwrite: true, onUpdate: apply });
    });
    hero.addEventListener("pointerleave", () => gsap.to(light, { ...home, duration: 1.6, ease: "power2.inOut", overwrite: true, onUpdate: apply }));
  } else {
    light.x = 50; light.y = 40; apply();
    gsap.to(light, { x: 56, y: 46, duration: 5, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: apply });
  }
}
