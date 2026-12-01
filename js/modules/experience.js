/* =========================================================
   Зал: переключатель «Свет: день / вечер».
   Меняет класс у секции — CSS подставляет другую обработку фото
   (переменная --photo-grade), а переход делает transition в CSS.
   ========================================================= */

export function initExperience() {
  const section = document.getElementById("experience");
  if (!section) return;
  const buttons = [...section.querySelectorAll(".lightswitch__btn")];

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const day = btn.dataset.light === "day";
      section.classList.toggle("is-day", day);
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    });
  });
}
