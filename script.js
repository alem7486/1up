document.documentElement.classList.add("js");

// Textos según el idioma de la página (las páginas en inglés tienen <html lang="en">)
const TEXTOS = document.documentElement.lang === "en"
  ? { emailInvalido: "Please enter a valid email, for example name@domain.com", enviando: "Sending...", gracias: "Thanks for your message, I'll get back to you as soon as possible.", boton: "Get in touch" }
  : { emailInvalido: "Por favor, escribí un correo válido, por ejemplo nombre@dominio.com", enviando: "Enviando...", gracias: "Gracias por tu mensaje, te responderemos lo antes posible.", boton: "Contactar" };

const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyFVd72f5Qmi12w6ap_3tSgYTinJw1nOeNSZg_NLmDxSFk5Xj1OjqWIRH9UxDmF220D/exec";

const form = document.getElementById("contact-form");
const button = document.getElementById("form-button");
const status = document.getElementById("form-status");

if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

const emailField = document.getElementById("email");
const emailValue = emailField ? emailField.value.trim() : "";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

if (!emailPattern.test(emailValue)) {
  status.className = "form-status error";
  status.textContent = TEXTOS.emailInvalido;
  if (emailField) emailField.focus();
  return;
}

    const params = new URLSearchParams();
    const countryField = document.getElementById("country");
    const country = countryField ? countryField.value : "";
    const levelField = document.getElementById("level");
    const level = levelField ? levelField.value : "";
    form.querySelectorAll("input, textarea, select").forEach(function (field) {
      let value = field.value;
      // El nivel y el país se suman al mensaje para que queden guardados en la planilla de Leads
      if (field.name === "message") {
        if (country) value = "[País: " + country + "] " + value;
        if (level) value = "[Nivel: " + level + "] " + value;
      }
      params.append(field.name || field.id, value);
    });
    params.append("lang", document.documentElement.lang || "es");

    if (button) {
      button.disabled = true;
      button.textContent = TEXTOS.enviando;
    }

    fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString()
    }).finally(function () {
      form.reset();
      if (status) {
        status.className = "form-status success";
        status.textContent = TEXTOS.gracias;
      }
      if (button) {
        button.disabled = false;
        button.textContent = TEXTOS.boton;
      }
    });
  });
}

// SELECTOR DE NIVELES
const nivelBtns = document.querySelectorAll(".nivel-btn");
const nivelPanel = document.getElementById("nivel-panel");
const nivelCta = document.getElementById("nivel-cta");
const levelSelect = document.getElementById("level");
let nivelActual = "2";

function mostrarNivel(n) {
  const datos = document.getElementById("nivel-" + n + "-datos");
  if (!nivelPanel || !datos) return;
  nivelActual = String(n);

  nivelBtns.forEach(function (btn) {
    const activo = btn.dataset.nivel === nivelActual;
    btn.setAttribute("aria-selected", String(activo));
    btn.tabIndex = activo ? 0 : -1;
    if (activo) nivelPanel.setAttribute("aria-labelledby", btn.id);
  });

  ["meta", "intro", "items", "formato", "precio"].forEach(function (campo) {
    const origen = datos.content.querySelector('[data-campo="' + campo + '"]');
    const destino = nivelPanel.querySelector('[data-campo="' + campo + '"]');
    if (origen && destino) destino.innerHTML = origen.innerHTML;
  });
  nivelPanel.querySelectorAll('[data-campo="n"]').forEach(function (el) {
    el.textContent = nivelActual;
  });
  nivelPanel.dataset.nivel = nivelActual;
}

nivelBtns.forEach(function (btn, i) {
  btn.addEventListener("click", function () {
    mostrarNivel(btn.dataset.nivel);
    // En celular la ficha queda debajo de la lista: la acercamos para que se vea el cambio
    if (window.matchMedia("(max-width: 800px)").matches && nivelPanel) {
      const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      nivelPanel.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
    }
  });
  // Flechas del teclado para moverse entre niveles
  btn.addEventListener("keydown", function (e) {
    let destino = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") destino = nivelBtns[(i + 1) % nivelBtns.length];
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") destino = nivelBtns[(i - 1 + nivelBtns.length) % nivelBtns.length];
    if (destino) {
      e.preventDefault();
      destino.focus();
      mostrarNivel(destino.dataset.nivel);
    }
  });
});

if (nivelCta && levelSelect) {
  nivelCta.addEventListener("click", function () {
    levelSelect.value = nivelActual;
  });
}

if (nivelBtns.length) mostrarNivel(nivelActual);

const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.getElementById("nav-menu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", function () {
    const isOpen = navMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  navMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navMenu.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(function (el) { observer.observe(el); });
} else {
  revealItems.forEach(function (el) { el.classList.add("is-visible"); });
}

const year = document.getElementById("year");
if (year) {
  year.textContent = new Date().getFullYear();
}

const loader = document.getElementById("loader");
const loaderFill = document.getElementById("loader-fill");
const loaderHero = document.getElementById("loader-hero");
const loaderPct = document.getElementById("loader-pct");

function hideLoader() {
  if (loader) {
    loader.classList.add("done");
    document.body.style.overflow = "";
  }
}

if (loader && loaderFill && loaderHero) {
  document.body.style.overflow = "hidden";
  let progress = 0;

  const timer = setInterval(function () {
    progress = Math.min(100, progress + Math.random() * 9 + 3);
    loaderFill.style.width = progress + "%";
loaderHero.style.left = "calc(" + progress + "% - " + progress * 0.46 + "px)";
    loaderPct.textContent = Math.floor(progress);

    if (progress >= 100) {
      clearInterval(timer);
      setTimeout(hideLoader, 350);
    }
  }, 110);

  setTimeout(hideLoader, 4000);
}

const scrollFill = document.getElementById("scroll-fill");
const scrollHero = document.getElementById("scroll-hero");
const scoreEl = document.getElementById("score");

function updateScrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;

  if (scrollFill) scrollFill.style.width = pct + "%";
  if (scrollHero) scrollHero.style.left = "calc(" + pct + "% - " + pct * 0.34 + "px)";
  if (scoreEl) scoreEl.textContent = String(Math.round(pct * 1000)).padStart(6, "0");
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

document.addEventListener("DOMContentLoaded", () => {

  const btn =
    document.getElementById("showMoreBtn");

  if (!btn) return;

  btn.addEventListener("click", () => {

    document
      .querySelectorAll(".hidden-post")
      .forEach(post => {
        post.style.display = "block";
      });

    btn.style.display = "none";

  });

});