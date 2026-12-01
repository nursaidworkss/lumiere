/* =========================================================
   Меню «Вечер в девяти актах».
   renderActs — собирает список и оглавление из данных.
   initActs   — «луч вечера»: точка света спускается по лучу вслед
                за прокруткой, текущий акт освещён, остальные в тени.
   ========================================================= */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function renderActs(list, index, acts) {
  if (!list) return;
  list.innerHTML = acts.map((a) => `
    <li class="act" id="act-${a.n.toLowerCase()}">
      <figure class="act__photo" data-reveal-photo>
        <div class="photo">
          <img src="assets/img/${a.img}-800.webp"
               srcset="assets/img/${a.img}-800.webp 800w, assets/img/${a.img}-1600.webp 1600w"
               sizes="(max-width: 767px) 90vw, 36vw"
               width="${a.w}" height="${a.h}" style="object-position:${a.pos}"
               alt="${esc(a.alt)}" loading="lazy" decoding="async">
        </div>
        <figcaption class="photo-credit">${esc(a.credit)} / Pexels</figcaption>
      </figure>
      <div class="exhibit" data-reveal>
        <p class="exhibit__meta label"><span class="exhibit__num">${a.n}</span><span class="act__light">${esc(a.light)}</span><span class="act__time">Подача ${esc(a.time)}</span></p>
        <h3 class="exhibit__title">${esc(a.title)}</h3>
        <p class="exhibit__parts">${a.parts.map(esc).join(" · ")}</p>
      </div>
    </li>`).join("");

  // оглавление: обычные ссылки-якоря — работают и без JavaScript-анимаций
  if (index) {
    index.innerHTML = acts.map((a) => `<a href="#act-${a.n.toLowerCase()}" aria-label="Акт ${a.n}: ${esc(a.title)}">${a.n}</a>`).join("");
  }
}

export function initActs({ gsap, ScrollTrigger, reduced }) {
  const section = document.getElementById("menu");
  const track = document.getElementById("actsTrack");
  if (!section || !track || !gsap || !ScrollTrigger) return;

  const beam = track.querySelector(".acts__beam");
  const glow = track.querySelector(".acts__glow");
  const items = [...track.querySelectorAll(".act")];
  const links = [...track.querySelectorAll(".acts__index a")];

  // 1) Точка света и «прогоревший» луч идут вслед за прокруткой (scrub)
  const line = { start: "top 55%", end: "bottom 55%" };
  gsap.timeline({
    scrollTrigger: {
      trigger: track, ...line,
      scrub: reduced ? true : 0.6,            // 0.6 c мягкого «догоняния»
      invalidateOnRefresh: true,              // пересчитать высоту при смене размера окна
      onToggle: (self) => section.classList.toggle("is-live", self.isActive),
    },
  })
    .fromTo(beam, { scaleY: 0 }, { scaleY: 1, ease: "none" }, 0)
    .fromTo(glow, { y: 0 }, { y: () => track.offsetHeight, ease: "none" }, 0);

  // 2) Текущий акт — тот, через который сейчас проходит линия на 55% экрана.
  //    Между актами (в промежутках) остаётся предыдущий — свет не «гаснет».
  const setCurrent = (i) => {
    items.forEach((el, k) => {
      el.classList.toggle("is-current", k === i);
      el.classList.toggle("is-passed", k <= i);
    });
    links.forEach((a, k) => a.setAttribute("aria-current", String(k === i)));
  };
  items.forEach((el, i) => {
    ScrollTrigger.create({
      trigger: el, ...line,
      onEnter: () => setCurrent(i),
      onEnterBack: () => setCurrent(i),
      onLeaveBack: () => i === 0 && setCurrent(-1), // прокрутили выше первого акта
    });
  });
}
