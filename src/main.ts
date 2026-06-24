import "./styles.css";

const root = document.documentElement;
const progress = document.querySelector<HTMLElement>("[data-scroll-progress]");
const cursorGlow = document.querySelector<HTMLElement>(".cursor-glow");
const header = document.querySelector<HTMLElement>("[data-header]");
const briefInput = document.querySelector<HTMLTextAreaElement>("#brief");
const mailLink = document.querySelector<HTMLAnchorElement>("[data-mail-link]");

const updateScrollState = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
  progress?.style.setProperty("--progress", `${amount}`);
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

const updateMailLink = () => {
  if (!briefInput || !mailLink) return;

  const body = briefInput.value.trim();
  const params = new URLSearchParams({
    subject: "Make Sprint",
    body: body || "Привет, make.tj. Хочу обсудить проект."
  });

  mailLink.href = `mailto:hello@make.tj?${params.toString()}`;
};

const formatMetric = (value: number) => {
  if (value === 0) return "0";
  return value.toLocaleString("ru-RU");
};

window.addEventListener("scroll", updateScrollState, { passive: true });
updateScrollState();

if (window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener(
    "pointermove",
    (event) => {
      root.style.setProperty("--pointer-x", `${event.clientX}px`);
      root.style.setProperty("--pointer-y", `${event.clientY}px`);
      cursorGlow?.classList.add("is-visible");
    },
    { passive: true }
  );
}

document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    card.style.setProperty("--tilt-x", `${(-y * 8).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(x * 10).toFixed(2)}deg`);
    card.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
    card.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
    card.style.removeProperty("--glow-x");
    card.style.removeProperty("--glow-y");
  });
});

document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((element) => {
  element.addEventListener("pointermove", (event) => {
    const bounds = element.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    element.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
  });

  element.addEventListener("pointerleave", () => {
    element.style.transform = "";
  });
});

const metricObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const metric = entry.target as HTMLElement;
      const target = Number(metric.dataset.count ?? "0");
      const startTime = performance.now();
      const duration = 1100;

      const tick = (now: number) => {
        const progressAmount = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progressAmount, 3);
        metric.textContent = formatMetric(Math.round(target * eased));

        if (progressAmount < 1) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
      observer.unobserve(metric);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll<HTMLElement>("[data-count]").forEach((metric) => {
  metricObserver.observe(metric);
});

const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-filter]"));
const workCards = Array.from(document.querySelectorAll<HTMLElement>("[data-category]"));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter ?? "all";

    filterButtons.forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });

    workCards.forEach((card) => {
      const isVisible = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !isVisible);
    });
  });
});

document.querySelectorAll<HTMLButtonElement>("[data-brief]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!briefInput) return;

    const value = button.dataset.brief ?? "";
    button.classList.toggle("is-selected");

    const selected = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-brief].is-selected"))
      .map((item) => item.dataset.brief)
      .filter(Boolean)
      .join(". ");

    briefInput.value = selected ? `${selected}.` : value;
    updateMailLink();
  });
});

briefInput?.addEventListener("input", updateMailLink);
updateMailLink();
