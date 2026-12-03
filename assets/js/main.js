const CONFIG = {
  whatsapp: "56989319762",
  // Set an address to enable the "Enviar por correo" button in the quote form.
  email: "",
};

/* ---------- Page loader ---------- */
const pageLoader = document.getElementById("page-loader");
const hideLoader = () => {
  if (!pageLoader || pageLoader.classList.contains("is-done")) return;
  pageLoader.classList.add("is-done");
  document.body.classList.remove("is-loading");
  window.setTimeout(() => pageLoader.remove(), 500);
};
const loaderStarted = performance.now();
const finishLoader = () => {
  const wait = Math.max(0, 700 - (performance.now() - loaderStarted));
  window.setTimeout(hideLoader, wait);
};
if (document.readyState === "complete") finishLoader();
else window.addEventListener("load", finishLoader, { once: true });
window.setTimeout(hideLoader, 3500);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

document.querySelectorAll("[data-wa]").forEach((link) => {
  link.href = waLink(link.dataset.wa);
  link.target = "_blank";
  link.rel = "noopener";
});

/* ---------- Header shadow ---------- */
const header = document.getElementById("site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- Off-canvas menu ---------- */
const menuToggle = document.getElementById("menu-toggle");
const menu = document.getElementById("site-menu");

const setMenu = (open) => {
  menu.classList.toggle("is-open", open);
  menu.inert = !open;
  document.body.classList.toggle("menu-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  if (open) menu.querySelector(".nav-link").focus({ preventScroll: true });
  else menuToggle.focus({ preventScroll: true });
};

menuToggle.addEventListener("click", () => setMenu(true));
menu.addEventListener("click", (e) => {
  if (e.target.closest("[data-menu-close], a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.classList.contains("is-open")) setMenu(false);
});

/* ---------- Active nav link ---------- */
const navLinks = [...document.querySelectorAll(".nav-link")];
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
navLinks.forEach((link) => {
  const section = document.querySelector(link.getAttribute("href"));
  if (section) sectionObserver.observe(section);
});

/* ---------- Scroll reveal ---------- */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------- Counters ---------- */
const animateCount = (el) => {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  if (prefersReducedMotion) return;
  const duration = 1400;
  const start = performance.now();
  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const countObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));

/* ---------- Corporate video ---------- */
const video = document.getElementById("obra-video");
if (video) {
  const playBtn = document.getElementById("video-play");
  const soundBtn = document.getElementById("video-sound");
  const fallback = document.getElementById("video-fallback");
  let pausedByUser = false;

  const syncPlayButton = () => {
    const paused = video.paused;
    playBtn.querySelector("[data-pause]").toggleAttribute("hidden", paused);
    playBtn.querySelector("[data-play]").toggleAttribute("hidden", !paused);
    playBtn.setAttribute("aria-label", paused ? "Reproducir video" : "Pausar video");
  };

  const syncSoundButton = () => {
    const muted = video.muted;
    soundBtn.querySelector("[data-muted]").toggleAttribute("hidden", !muted);
    soundBtn.querySelector("[data-unmuted]").toggleAttribute("hidden", muted);
    soundBtn.setAttribute("aria-label", muted ? "Activar sonido" : "Silenciar video");
    soundBtn.setAttribute("aria-pressed", String(!muted));
  };

  const showFallback = () => {
    if (fallback) fallback.hidden = false;
    if (playBtn) playBtn.hidden = true;
    if (soundBtn) soundBtn.hidden = true;
  };

  video.addEventListener("error", showFallback);
  video.querySelector("source")?.addEventListener("error", showFallback);
  if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) showFallback();

  playBtn.addEventListener("click", () => {
    if (video.paused) {
      pausedByUser = false;
      video.play().catch(() => {});
    } else {
      pausedByUser = true;
      video.pause();
    }
  });

  soundBtn.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) {
      pausedByUser = false;
      video.play().catch(() => {});
    }
  });

  video.addEventListener("play", syncPlayButton);
  video.addEventListener("pause", syncPlayButton);
  video.addEventListener("volumechange", syncSoundButton);

  if (prefersReducedMotion) {
    video.removeAttribute("autoplay");
    video.pause();
    pausedByUser = true;
  }

  new IntersectionObserver(
    ([entry]) => {
      if (fallback.hidden === false) return;
      if (entry.isIntersecting && !pausedByUser) video.play().catch(() => {});
      else if (!entry.isIntersecting && !video.paused) video.pause();
    },
    { threshold: 0.25 }
  ).observe(video);

  syncPlayButton();
  syncSoundButton();
}

/* ---------- Filter chips (clients + gallery) ---------- */
const setupFilter = (buttonAttr, gridId) => {
  const buttons = document.querySelectorAll(`[${buttonAttr}]`);
  const items = document.querySelectorAll(`#${gridId} > [data-category]`);
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.getAttribute(buttonAttr);
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      items.forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.hidden = !show;
        if (show) item.classList.add("is-visible");
      });
    });
  });
};
setupFilter("data-client-filter", "client-grid");
setupFilter("data-gallery-filter", "gallery-grid");

/* ---------- Before / after slider ---------- */
const ba = document.getElementById("before-after");
if (ba) {
  const range = ba.querySelector(".ba__range");
  const update = () => ba.style.setProperty("--pos", `${range.value}%`);
  range.addEventListener("input", update);
  update();
}

/* ---------- Lightbox ---------- */
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
let currentIndex = 0;

const visibleGalleryItems = () => [...document.querySelectorAll("#gallery-grid > li:not([hidden]) .gallery-item")];

const showImage = (index) => {
  const items = visibleGalleryItems();
  if (!items.length) return;
  currentIndex = (index + items.length) % items.length;
  const item = items[currentIndex];
  const thumb = item.querySelector("img");
  lightboxImg.src = item.dataset.full;
  lightboxImg.alt = thumb.alt;
  lightboxCaption.textContent = thumb.alt;
};

document.getElementById("gallery-grid").addEventListener("click", (e) => {
  const item = e.target.closest(".gallery-item");
  if (!item) return;
  showImage(visibleGalleryItems().indexOf(item));
  lightbox.showModal();
});

lightbox.querySelector("[data-lightbox-close]").addEventListener("click", () => lightbox.close());
lightbox.querySelector("[data-lightbox-prev]").addEventListener("click", () => showImage(currentIndex - 1));
lightbox.querySelector("[data-lightbox-next]").addEventListener("click", () => showImage(currentIndex + 1));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.close();
});
lightbox.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") showImage(currentIndex - 1);
  if (e.key === "ArrowRight") showImage(currentIndex + 1);
});

/* ---------- Quote form ---------- */
const form = document.getElementById("quote-form");
const formError = document.getElementById("form-error");
const emailBtn = document.getElementById("send-email");

const buildMessage = () => {
  const data = new FormData(form);
  const fields = [
    ["Nombre", data.get("nombre")],
    ["Empresa / Institución", data.get("empresa")],
    ["Teléfono", data.get("telefono")],
    ["Tipo de proyecto", data.get("tipo")],
    ["Mensaje", data.get("mensaje")],
  ]
    .filter(([, value]) => value && value.trim())
    .map(([label, value]) => `*${label}:* ${value.trim()}`);
  return ["Hola MVergara Ingeniería y Construcción, quisiera cotizar un proyecto.", "", ...fields].join("\n");
};

const validate = () => {
  let firstInvalid = null;
  form.querySelectorAll("[required]").forEach((field) => {
    const valid = field.value.trim() !== "" && field.checkValidity();
    field.setAttribute("aria-invalid", String(!valid));
    if (!valid && !firstInvalid) firstInvalid = field;
  });
  formError.hidden = !firstInvalid;
  firstInvalid?.focus();
  return !firstInvalid;
};

form.addEventListener("input", (e) => {
  if (e.target.getAttribute("aria-invalid") === "true" && e.target.checkValidity() && e.target.value.trim()) {
    e.target.setAttribute("aria-invalid", "false");
  }
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validate()) return;
  window.open(waLink(buildMessage()), "_blank", "noopener");
});

if (CONFIG.email) {
  emailBtn.hidden = false;
  emailBtn.addEventListener("click", () => {
    if (!validate()) return;
    const subject = `Cotización: ${new FormData(form).get("tipo")}`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildMessage().replaceAll("*", ""))}`;
  });
}
