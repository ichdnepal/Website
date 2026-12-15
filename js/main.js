// Institute for Climate, Health and Development — site script
(function () {
  "use strict";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Logo: play the drawing animation again when the pointer moves onto it
  var brandMark = document.querySelector(".brand-mark");
  var brandLink = brandMark && brandMark.closest(".brand");
  if (brandLink) {
    brandLink.addEventListener("mouseenter", function () {
      brandMark.classList.remove("is-drawing");
      void brandMark.getBoundingClientRect(); // restart the CSS animation
      brandMark.classList.add("is-drawing");
    });
  }

  // Announcement bar: closing it hides it, and remembers that for this announcement
  var announce = document.getElementById("announce");
  var announceClose = announce && announce.querySelector(".announce-close");
  if (announceClose) {
    announceClose.hidden = false;
    announceClose.addEventListener("click", function () {
      announce.hidden = true;
      try { localStorage.setItem("ichd-announce-closed", announce.getAttribute("data-announce")); } catch (e) {}
      if (brandLink) brandLink.focus();
    });
  }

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

  // Focus areas: only the highlights show until an area is clicked.
  // One area's details are open at a time; clicking it again closes them.
  var focusButtons = Array.prototype.slice.call(document.querySelectorAll(".focus-btn"));
  function showFocus(btn, open) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    btn.setAttribute("aria-expanded", String(open));
    btn.closest(".focus-card").classList.toggle("is-open", open);
    if (panel) panel.hidden = !open;
    return panel;
  }
  function toggleFocus(btn, forceOpen) {
    var open = forceOpen || btn.getAttribute("aria-expanded") !== "true";
    focusButtons.forEach(function (b) { showFocus(b, false); });
    return open ? showFocus(btn, true) : null;
  }
  focusButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var panel = toggleFocus(btn);
      if (panel) panel.scrollIntoView({ block: "nearest" });
    });
  });
  // A "Read more" link that points at a focus area scrolls to it and opens it.
  // The page address is left unchanged, so a reload never opens an area by itself.
  document.querySelectorAll('a[href^="#focus-"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var card = document.getElementById(a.getAttribute("href").slice(1));
      var btn = card && card.querySelector(".focus-btn");
      if (!btn) return;
      e.preventDefault();
      toggleFocus(btn, true);
      card.scrollIntoView({ block: "start" });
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
