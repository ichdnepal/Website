// Institute for Climate, Health and Development — site script
(function () {
  "use strict";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Header shadow on scroll
  var header = document.querySelector(".site-header");
  function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  function closeNav() {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  // "About us" drop-down panel: hover or click on desktop, accordion on mobile
  var megaItem = nav.querySelector(".has-mega");
  var megaToggle = megaItem && megaItem.querySelector(".mega-toggle");
  var desktop = window.matchMedia("(min-width: 861px)");
  var megaTimer;
  function setMega(open) {
    clearTimeout(megaTimer);
    megaItem.classList.toggle("open", open);
    megaToggle.setAttribute("aria-expanded", String(open));
  }
  if (megaItem) {
    megaToggle.addEventListener("click", function () {
      setMega(!megaItem.classList.contains("open"));
    });
    megaItem.addEventListener("mouseenter", function () {
      if (desktop.matches) setMega(true);
    });
    megaItem.addEventListener("mouseleave", function () {
      if (desktop.matches) megaTimer = setTimeout(function () { setMega(false); }, 200);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && megaItem.classList.contains("open")) {
        setMega(false);
        megaToggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (desktop.matches && !megaItem.contains(e.target)) setMega(false);
    });
    megaItem.addEventListener("focusout", function (e) {
      if (desktop.matches && !megaItem.contains(e.relatedTarget)) setMega(false);
    });
  }

  nav.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () {
      closeNav();
      if (megaItem) setMega(false);
    });
  });

  // Highlight active section in nav (top-level items only)
  // (on other pages the menu links point to "/#section", so nothing is highlighted there)
  function targetOf(l) { return l.getAttribute("href") || l.getAttribute("data-section"); }
  var links = Array.prototype.slice.call(
    nav.querySelectorAll(':scope > a:not(.btn), :scope > .has-mega > .mega-toggle')
  ).filter(function (l) { return /^#/.test(targetOf(l)) && document.querySelector(targetOf(l)); });
  var sections = links
    .map(function (l) { return document.querySelector(targetOf(l)); })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (l) {
            l.classList.toggle("active", targetOf(l) === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });

    // Reveal-on-scroll
    var revealTargets = document.querySelectorAll(
      ".section-head, .theme-card, .card, .step, .program, .mv-card, .stats li, .sdg-list li, .partner, .contact-channels"
    );
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      revealObserver.observe(el);
    });
  }
})();
