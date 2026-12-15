// Institute for Climate, Health and Development — site script
(function () {
  "use strict";

  // Text the script writes, in the language of the page
  var isNepali = document.documentElement.lang === "ne";
  var TEXT = isNepali
    ? { openMenu: "मेनु खोल्नुहोस्", closeMenu: "मेनु बन्द गर्नुहोस्" }
    : { openMenu: "Open menu", closeMenu: "Close menu" };
  function nepaliDigits(n) {
    return String(n).replace(/[0-9]/g, function (d) { return "०१२३४५६७८९".charAt(d); });
  }

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) {
    var year = new Date().getFullYear();
    yearEl.textContent = isNepali ? nepaliDigits(year) : year;
  }

  // Language switch: keep the reader at the same section of the page
  var langSwitch = document.querySelector(".lang-switch");
  if (langSwitch) {
    langSwitch.addEventListener("click", function () {
      var href = langSwitch.getAttribute("href");
      if (location.hash && href.indexOf("#") < 0) langSwitch.setAttribute("href", href + location.hash);
    });
  }

  // Nepali pages: once per visit, a notice that the Nepali translation was made with AI support
  var NOTICE_KEY = "ichd-ne-ai-notice";
  var noticeSeen = false;
  try { noticeSeen = sessionStorage.getItem(NOTICE_KEY) === "1"; } catch (e) {}
  if (isNepali && !noticeSeen && window.HTMLDialogElement) {
    var notice = document.createElement("dialog");
    notice.className = "ai-notice";
    notice.setAttribute("lang", "ne");
    notice.setAttribute("aria-labelledby", "ai-notice-title");
    notice.setAttribute("aria-describedby", "ai-notice-text");
    notice.innerHTML =
      '<div class="ai-notice-body">' +
        '<svg class="ai-notice-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7.5v.01"/></svg>' +
        '<h2 id="ai-notice-title">सूचना</h2>' +
        '<p id="ai-notice-text">यस वेबसाइटको नेपाली अनुवाद कृत्रिम बौद्धिकता (एआई)को सहयोगमा तयार गरिएको हो।</p>' +
        '<form method="dialog" class="ai-notice-actions">' +
          '<button class="btn btn-navy btn-sm" autofocus>ठीक छ</button>' +
          '<a class="ai-notice-english" hreflang="en">अंग्रेजी संस्करण हेर्नुहोस्</a>' +
        '</form>' +
      '</div>';
    var english = notice.querySelector(".ai-notice-english");
    english.setAttribute("href", (langSwitch && langSwitch.getAttribute("href")) || "/");
    english.addEventListener("click", function () {
      if (location.hash && english.getAttribute("href").indexOf("#") < 0) english.setAttribute("href", english.getAttribute("href") + location.hash);
    });
    notice.addEventListener("close", function () {
      try { sessionStorage.setItem(NOTICE_KEY, "1"); } catch (e) {}
    });
    // A click on the dimmed page around the notice also closes it
    notice.addEventListener("click", function (e) {
      if (e.target === notice) notice.close();
    });
    document.body.appendChild(notice);
    try { notice.showModal(); } catch (e) { notice.remove(); }
  }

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

  // Announcement bar: closing it hides it for the rest of this visit only
  try { localStorage.removeItem("ichd-announce-closed"); } catch (e) {} // left by the old, permanent close
  var announce = document.getElementById("announce");
  var announceClose = announce && announce.querySelector(".announce-close");
  if (announceClose) {
    announceClose.hidden = false;
    announceClose.addEventListener("click", function () {
      announce.hidden = true;
      try { sessionStorage.setItem("ichd-announce-closed", announce.getAttribute("data-announce")); } catch (e) {}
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
    toggle.setAttribute("aria-label", TEXT.openMenu);
  }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? TEXT.closeMenu : TEXT.openMenu);
  });
  // "About us" drop-down panel: hover or click on desktop, accordion on mobile
  var megaItem = nav.querySelector(".has-mega");
  var megaToggle = megaItem && megaItem.querySelector(".mega-toggle");
  var desktop = window.matchMedia("(min-width: 981px)");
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
