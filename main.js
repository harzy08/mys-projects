// Capico landing page scripts. Every block checks that its elements exist.

// 1. Mobile menu
const header = document.querySelector(".header");
const toggle = document.querySelector(".header__toggle");
const panel = document.querySelector(".header__panel");

let menuOpen = false;
function setMenu(open) {
  if (!toggle || !panel) return;
  menuOpen = open;
  panel.classList.toggle("is-open", open);
  document.body.classList.toggle("is-locked", open);
}

if (toggle && panel) {
  toggle.addEventListener("click", () => {
    setMenu(!menuOpen);
  });
  window.matchMedia("(max-width: 1024px)").addEventListener("change", () => setMenu(false));
  panel.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
}

// 2. Header background after scrolling
if (header) {
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

// 3. Language switcher (demo: changes the label and the lang attribute)
const langButton = document.querySelector(".lang__btn");
const langList = document.querySelector(".lang__list");

if (langButton && langList) {
  const closeLang = () => {
    langList.classList.remove("is-open");
  };

  langButton.addEventListener("click", () => {
    langList.classList.toggle("is-open");
  });

  langList.addEventListener("click", (event) => {
    const item = event.target.closest(".lang__item");
    if (!item) return;
    const lang = item.textContent.trim() === "Русский" ? "ru" : "en";
    langButton.textContent = lang;
    document.documentElement.lang = lang;
    closeLang();
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".lang")) closeLang();
  });
}

// 4. Appear on scroll
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reduced) {
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealItems.forEach((el) => revealObserver.observe(el));
} else {
  revealItems.forEach((el) => el.classList.add("is-visible"));
}

// 5. Animated counters
const counterValues = [
  { selector: ".numbers__big", target: 18.5, decimals: 1, prefix: "$", suffix: " B+" },
  { selector: ".stat-card:nth-child(1) strong", target: 21.5, decimals: 1, prefix: "", suffix: " K+" },
  { selector: ".stat-card:nth-child(2) strong", target: 325, decimals: 0, prefix: "", suffix: " M+" }
];

function animateCounter(el, config) {
  const duration = 1600;
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = config.prefix + (config.target * eased).toFixed(config.decimals) + config.suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const counterObserver = "IntersectionObserver" in window && !reduced
  ? new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const config = counterValues.find((item) => document.querySelector(item.selector) === entry.target);
          if (config) animateCounter(entry.target, config);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 })
  : null;

counterValues.forEach((config) => {
  const element = document.querySelector(config.selector);
  if (!element) return;
  if (counterObserver) counterObserver.observe(element);
});

// 6. Cards carousel
const track = document.querySelector(".comfort__track");
const prevButton = document.querySelector(".carousel-prev");
const nextButton = document.querySelector(".carousel-next");

if (track && prevButton && nextButton) {
  const step = () => {
    const card = track.querySelector(".comfort-card");
    return card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
  };

  const updateArrows = () => {
    if (track.scrollWidth > track.clientWidth) track.tabIndex = 0;
    else track.removeAttribute("tabindex");
    prevButton.disabled = track.scrollLeft <= 0.5;
    nextButton.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 0.5;
  };

  prevButton.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: reduced ? "instant" : "smooth" }));
  nextButton.addEventListener("click", () => track.scrollBy({ left: step(), behavior: reduced ? "instant" : "smooth" }));
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();
}

// 7. Functions panel
const functions = [
  { title: "Stop Loss and Take Profit", text: "Set protective and profit-taking levels in one click and let the terminal watch the price for you." },
  { title: "Trailing", text: "The stop level follows the price at a set distance and locks in profit when the market moves in your favor." },
  { title: "Timeout and Candle Stop Loss", text: "Close a position if the price stays beyond the level longer than the set time or after the candle closes." },
  { title: "Pending orders", text: "You can create orders both above the current price and below. Funds on the balance sheet are not blocked. Such orders are “not seen” by the exchange." },
  { title: "Trading on the chart channel bot", text: "Draw a channel on the chart and let the bot trade the range: buy near support and sell near resistance." },
  { title: "Ladder and averaging", text: "Place a grid of orders at different prices to enter gradually and improve the average entry price." },
  { title: "Automatic breakeven", text: "Move the stop to the entry price as soon as the position reaches the profit you choose." },
  { title: "Booster", text: "Increase the position step by step while the trade moves in the planned direction." },
  { title: "Panic Sell", text: "Close all open positions and cancel active orders with a single button." },
];

const fnList = document.querySelector("#functions-list");
const fnCard = document.querySelector("#fn-card");
const fnTitle = document.querySelector("#fn-title");
const fnText = document.querySelector("#fn-text");

if (fnList && fnCard && fnTitle && fnText) {
  let current = 3;

  functions.forEach((item, index) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "functions__item";
    button.textContent = item.title;
    li.appendChild(button);
    fnList.appendChild(li);
  });

  const buttons = fnList.querySelectorAll(".functions__item");

  function show(index) {
    current = (index + functions.length) % functions.length;
    fnCard.classList.add("is-changing");
    window.setTimeout(() => {
      fnTitle.textContent = functions[current].title;
      fnText.textContent = functions[current].text;
      fnCard.classList.remove("is-changing");
    }, 180);
    buttons.forEach((btn, i) => {
      btn.classList.toggle("is-active", i === current);
    });
  }

  fnList.addEventListener("click", (event) => {
    const btn = event.target.closest(".functions__item");
    if (btn) show(Array.from(buttons).indexOf(btn));
  });
  document.querySelector(".fn-prev")?.addEventListener("click", () => show(current - 1));
  document.querySelector(".fn-next")?.addEventListener("click", () => show(current + 1));

  buttons[current].classList.add("is-active");
}
