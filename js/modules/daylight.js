/* =========================================================
   «Один день света»: при прокрутке страница плавно меняет цвет
   между ночью (charcoal) и днём (ivory).

   Как это работает:
   1. У каждой секции есть data-tone="night | dark | day".
   2. Цвета тонов задаются ТОЛЬКО в css/tokens.css (переменные --tone-*).
      Мы читаем их прямо из CSS, поэтому цвета не дублируются в JS.
   3. Когда секция доходит до середины экрана, GSAP плавно меняет
      переменные --page-* у <html>, и вся страница перекрашивается.
   ========================================================= */

export function initDaylight({ gsap, ScrollTrigger, reduced }) {
  if (!gsap || !ScrollTrigger) return; // без GSAP каждая секция просто закрашена своим цветом

  const root = document.documentElement;
  const sections = [...document.querySelectorAll("[data-tone]")];
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  // читаем цвета тона из CSS этой секции
  const toneOf = (el) => {
    const cs = getComputedStyle(el);
    const v = (name) => cs.getPropertyValue(name).trim();
    return { "--page-bg": v("--tone-bg"), "--page-fg": v("--tone-fg"), "--page-muted": v("--tone-muted"), "--page-line": v("--tone-line") };
  };
  const tones = new Map(sections.map((s) => [s, toneOf(s)]));

  let current = null;
  const setTone = (section, instant = false) => {
    if (section === current) return;
    current = section;
    const t = tones.get(section);
    gsap.to(root, { ...t, duration: instant || reduced ? 0 : 1.2, ease: "power2.inOut", overwrite: true });
    if (themeMeta) themeMeta.setAttribute("content", t["--page-bg"]); // цвет панели браузера на телефоне
  };

  // включаем режим «живого» цвета: секции становятся прозрачными
  root.classList.add("has-daylight");

  // Какая секция сейчас пересекает линию на 55% высоты экрана — та и задаёт цвет.
  // Считаем это при каждой прокрутке и пересчёте раскладки: так цвет верный
  // даже при резком прыжке (якорь, восстановление прокрутки браузером).
  const sectionAtLine = () => {
    const line = window.innerHeight * 0.55;
    return sections.find((s) => { const r = s.getBoundingClientRect(); return r.top <= line && r.bottom > line; })
      || (window.scrollY < 10 ? sections[0] : sections[sections.length - 1]);
  };

  setTone(sectionAtLine(), true); // стартовый цвет — без анимации

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: () => setTone(sectionAtLine()),
    onRefresh: () => setTone(sectionAtLine(), true),
  });
}
