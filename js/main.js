/* =========================================================
   LUMIÈRE — точка входа.
   Здесь только подключаются модули; вся логика — в js/modules/.
   GSAP подключён обычными <script defer> в index.html и доступен
   как window.gsap. Если он не загрузился, сайт всё равно работает —
   просто без анимаций.
   ========================================================= */
import { acts } from "./data/menu.js";
import { renderActs, initActs } from "./modules/acts.js";
import { initExperience } from "./modules/experience.js";
import { initReservation, initReserveBar } from "./modules/reservation.js";
import { initMotion } from "./modules/motion.js";
import { initNav } from "./modules/nav.js";
import { initHero } from "./modules/hero.js";
import { initDaylight } from "./modules/daylight.js";
import { initReveal } from "./modules/reveal.js";

const motion = {
  gsap: window.gsap,
  ScrollTrigger: window.ScrollTrigger,
  reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
};
if (motion.gsap && motion.ScrollTrigger) motion.gsap.registerPlugin(motion.ScrollTrigger);

renderActs(document.getElementById("actsList"), document.getElementById("actsIndex"), acts);
initNav();
initHero(motion);
initDaylight(motion);
initReveal(motion);
initActs(motion);
initExperience();
initReservation(motion);
initReserveBar();
initMotion(motion);

// когда догрузятся шрифты и фото, пересчитываем позиции триггеров прокрутки
window.addEventListener("load", () => motion.ScrollTrigger && motion.ScrollTrigger.refresh());
