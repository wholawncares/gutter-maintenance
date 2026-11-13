/* THEME 8 — "Bold Contractor" front-end behaviours. Sections are inlined at
   generation time, so there is no client-side component loading. */

function initNavbar() {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-links");
  if (!toggle || !menu) return;
  var isMobileNav = function () {
    return window.matchMedia("(max-width: 991px)").matches;
  };
  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("open");
    document.body.classList.remove("menu-open");
    // Collapse any open sub-menus so the menu reopens with them closed.
    menu.querySelectorAll(".nav-dd.open").forEach(function (d) {
      d.classList.remove("open");
    });
  };
  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    menu.classList.toggle("open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
    if (isOpen) closeMenu();
  });
  menu.querySelectorAll("a").forEach(function (link) {
    // A direct-child <a> of a .nav-dd is the Services/Areas sub-menu toggle. On
    // mobile, tapping it opens/closes the sub-menu (+ / −) instead of navigating
    // or closing the whole menu.
    var isDdToggle =
      link.parentElement && link.parentElement.classList.contains("nav-dd");
    link.addEventListener("click", function (e) {
      if (isDdToggle && isMobileNav()) {
        e.preventDefault();
        var dd = link.closest(".nav-dd");
        if (dd) dd.classList.toggle("open");
      } else {
        closeMenu();
      }
    });
  });
  document.addEventListener(
    "keydown",
    (event) => event.key === "Escape" && closeMenu(),
  );
}

function initAccordions() {
  document.querySelectorAll(".accordion article").forEach((item) => {
    const button = item.querySelector("button");
    if (!button) return;
    button.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");
      document.querySelectorAll(".accordion article").forEach((other) => {
        other.classList.remove("open");
        other.querySelector("button")?.setAttribute("aria-expanded", "false");
        const s = other.querySelector("button b");
        if (s) s.textContent = "+";
      });
      if (!wasOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
        const s = button.querySelector("b");
        if (s) s.textContent = "−";
      }
    });
  });
}

/* Interactive process stepper — reads step content from the clicked article's
   data attributes so it stays niche-driven (no hardcoded copy). */
function initProcess() {
  const title = document.getElementById("process-title");
  const description = document.getElementById("process-description");
  const label = document.getElementById("process-step");
  const meter = document.querySelector(".process-meter span");
  const buttons = document.querySelectorAll("[data-process]");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.getAttribute("data-process"));
      document
        .querySelectorAll(".process-list article")
        .forEach((item) => item.classList.remove("active"));
      button.closest("article")?.classList.add("active");
      if (label)
        label.textContent = "STEP " + String(index + 1).padStart(2, "0");
      if (title) title.textContent = button.getAttribute("data-title") || "";
      if (description)
        description.textContent = button.getAttribute("data-desc") || "";
      if (meter) meter.style.width = ((index + 1) / buttons.length) * 100 + "%";
    });
  });
}

/* Self-hosted scroll reveal — replaces the third-party sal.js (unpkg). Crucially
   LCP-safe: elements are visible by DEFAULT; JS adds the hidden/animated state
   ONLY to elements that start BELOW the fold, so the hero (the LCP element) is
   never hidden and never waits on a script. Respects reduced-motion. */
function initReveal() {
  var els = document.querySelectorAll("[data-sal]");
  if (!els.length) return;
  var reduce =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return; // leave visible
  var vh = window.innerHeight || document.documentElement.clientHeight;
  if (!vh) return; // viewport unknown → hide nothing (LCP-safe)
  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("sal-shown");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
  );
  els.forEach(function (el) {
    // Pre-hide (and animate on scroll) ONLY elements that start fully below the
    // fold. Anything already touching the first screenful — the hero/LCP — is
    // left painted so it never waits on JS.
    if (el.getBoundingClientRect().top >= vh) {
      el.classList.add("sal-hidden");
      io.observe(el);
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initAccordions();
  initProcess();
  initReveal();
});
