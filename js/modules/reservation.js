/* =========================================================
   Бронь-письмо и нижняя полоса брони.
   ⚠️ Демо: заявка НЕ отправляется на сервер, а сохраняется в
   localStorage браузера. Для настоящего ресторана здесь был бы
   fetch() на сервер или в бота администратора.
   ========================================================= */

const OPEN_DAYS = [2, 3, 4, 5, 6];          // вт–сб (0 — воскресенье)
const LAST_SEATING = "21:00";
const DAYS_AHEAD = 60;
const STORAGE_KEY = "lumiere_letters";

// «пятница» → «в пятницу»: винительный падеж для фразы приглашения
const WEEKDAY_IN = ["в воскресенье", "в понедельник", "во вторник", "в среду", "в четверг", "в пятницу", "в субботу"];
const OCCASION_NOTE = {
  "день рождения": "К десерту принесём свечу.",
  "годовщина": "Придержим для вас стол у окна.",
  "деловой ужин": "Посадим подальше от кухни — там тише.",
};

const pad = (n) => String(n).padStart(2, "0");
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };

/** Ближайший день, когда ресторан открыт и ещё можно сесть. */
function nextOpenDay(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tooLate = `${pad(now.getHours())}:${pad(now.getMinutes())}` >= LAST_SEATING;
  if (tooLate) d.setDate(d.getDate() + 1);
  while (!OPEN_DAYS.includes(d.getDay())) d.setDate(d.getDate() + 1);
  return d;
}

export function initReservation({ gsap, reduced }) {
  const form = document.getElementById("reserveForm");
  const invite = document.getElementById("invite");
  if (!form || !invite) return;

  const status = document.getElementById("letterStatus");
  const f = form.elements;
  form.querySelector('[type="submit"]').disabled = false; // скрипт работает — форму можно отправлять

  // ---------- Даты: от сегодня до +60 дней, по умолчанию — ближайший рабочий день ----------
  const today = new Date();
  const max = new Date(today); max.setDate(max.getDate() + DAYS_AHEAD);
  f.date.min = toISO(today);
  f.date.max = toISO(max);
  f.date.value = toISO(nextOpenDay(today));

  // ---------- Проверка ----------
  const rules = {
    date: (v) => {
      if (!v) return "Выберите дату.";
      if (v < f.date.min) return "Эта дата уже прошла.";
      if (v > f.date.max) return `Бронь открыта на ${DAYS_AHEAD} дней вперёд.`;
      if (!OPEN_DAYS.includes(fromISO(v).getDay())) return "В воскресенье и понедельник мы закрыты — выберите другой день.";
      return "";
    },
    time: (v) => {
      if (f.date.value === toISO(new Date())) {
        const now = new Date();
        if (v <= `${pad(now.getHours())}:${pad(now.getMinutes())}`) return "Это время сегодня уже прошло — выберите позже.";
      }
      return "";
    },
    name: (v) => (v.trim().length < 2 ? "Как к вам обращаться?" : ""),
    contact: (v) => {
      const s = v.trim();
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
      const phone = s.replace(/\D/g, "").length >= 10;
      return email || phone ? "" : "Оставьте телефон или почту — чтобы было куда ответить.";
    },
  };

  // поля внутри фразы-письма показывают ошибку общей строкой, обычные — под собой
  const inLetter = ["date", "time"];
  const showError = (name, msg) => {
    const el = f[name];
    el.setAttribute("aria-invalid", String(Boolean(msg)));
    if (inLetter.includes(name)) {
      el.classList.toggle("is-invalid", Boolean(msg));
    } else {
      const field = el.closest(".field");
      field.classList.toggle("has-error", Boolean(msg));
      field.querySelector(".field__error").textContent = msg;
    }
  };
  const check = (name) => { const msg = rules[name](f[name].value); showError(name, msg); return msg; };
  const checkLetter = () => { status.textContent = inLetter.map(check).find(Boolean) || ""; };

  f.date.addEventListener("change", checkLetter);
  f.time.addEventListener("change", checkLetter);
  ["name", "contact"].forEach((n) => {
    f[n].addEventListener("blur", () => check(n));
    f[n].addEventListener("input", () => { if (f[n].getAttribute("aria-invalid") === "true") check(n); });
  });

  // ---------- Отправка ----------
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    checkLetter();
    const errors = ["date", "time", "name", "contact"].filter((n) => rules[n](f[n].value));
    ["name", "contact"].forEach(check);
    if (errors.length) { f[errors[0]].focus(); return; }

    const letter = {
      guests: f.guests.value,
      guestsText: f.guests.selectedOptions[0].textContent,
      date: f.date.value, time: f.time.value, occasion: f.occasion.value,
      name: f.name.value.trim(), contact: f.contact.value.trim(), note: f.note.value.trim(),
      createdAt: new Date().toISOString(),
    };
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      all.push(letter);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch (_) { /* приватный режим браузера — просто не сохраняем */ }

    showInvite(letter);
  });

  // ---------- Приглашение ----------
  const showInvite = (l) => {
    const d = fromISO(l.date);
    const dayMonth = d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
    const when = `${WEEKDAY_IN[d.getDay()]}, ${dayMonth}, в ${l.time}`;
    document.getElementById("inviteWhen").textContent = when.charAt(0).toUpperCase() + when.slice(1) + ".";
    const parts = [`${l.name}, стол на ${l.guestsText}.`];
    if (OCCASION_NOTE[l.occasion]) parts.push(OCCASION_NOTE[l.occasion]);
    parts.push(`В настоящем ресторане ответ пришёл бы на ${l.contact}.`);
    document.getElementById("inviteDetails").textContent = parts.join(" ");

    form.hidden = true;
    invite.hidden = false;
    invite.focus({ preventScroll: true });
    invite.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });

    if (gsap && !reduced) {
      const card = invite.querySelector(".invite__card");
      gsap.fromTo(card, { clipPath: "circle(0% at 50% 40%)" }, { clipPath: "circle(110% at 50% 40%)", duration: 1.6, ease: "power2.inOut", clearProps: "clipPath" });
      gsap.from(card.children, { y: 16, opacity: 0, duration: 1, stagger: 0.08, delay: 0.5, ease: "expo.out" });
    }
  };

  document.getElementById("inviteAgain").addEventListener("click", () => {
    invite.hidden = true;
    form.hidden = false;
    f.name.focus();
  });
}

/* ---------- Нижняя полоса брони (телефоны и планшеты) ----------
   Видна после первого экрана; прячется у формы брони, у контактов,
   в подвале и когда открыто мобильное меню. */
export function initReserveBar() {
  const bar = document.getElementById("reserveBar");
  const hero = document.querySelector(".hero");
  if (!bar || !hero) return;
  const btn = bar.querySelector("a");
  const state = { pastHero: false, nearEnd: new Set() };

  const update = () => {
    const show = state.pastHero && state.nearEnd.size === 0 && !document.body.classList.contains("is-locked");
    bar.classList.toggle("is-shown", show);
    bar.setAttribute("aria-hidden", String(!show));
    btn.tabIndex = show ? 0 : -1;
  };

  new IntersectionObserver(([e]) => {
    state.pastHero = !e.isIntersecting && e.boundingClientRect.top < 0;
    update();
  }, { rootMargin: "0px 0px -40% 0px" }).observe(hero);

  const endIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? state.nearEnd.add(e.target) : state.nearEnd.delete(e.target)));
    update();
  });
  ["#reserve", "#contacts", ".footer"].forEach((s) => { const el = document.querySelector(s); if (el) endIO.observe(el); });

  // меню открыто → у body класс is-locked → полоса прячется
  new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ["class"] });
}
