/* ==========================================================================
   Axl Rich — portfolio interactions
   Navigation, theme, scroll spy, reveals, contact form, copyright year.
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const body = document.body;
  const header = document.getElementById("header");
  const nav = document.getElementById("site-nav");
  const navToggle = document.getElementById("nav-toggle");
  const navClose = document.getElementById("nav-close");
  const navLinks = Array.from(document.querySelectorAll(".site-nav__link"));
  const themeToggle = document.getElementById("theme-toggle");
  const mobileQuery = window.matchMedia("(max-width: 959px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------- Navigation ------------------------------ */
  let lastFocused = null;

  function setNavAria() {
    if (!nav) return;

    if (mobileQuery.matches) {
      const isOpen = nav.classList.contains("is-open");
      nav.setAttribute("aria-hidden", isOpen ? "false" : "true");
    } else {
      nav.removeAttribute("aria-hidden");
    }
  }

  function openNav() {
    if (!nav || !navToggle || !mobileQuery.matches) return;

    lastFocused = document.activeElement;
    nav.classList.add("is-open");
    body.classList.add("nav-open");
    navToggle.setAttribute("aria-expanded", "true");
    nav.setAttribute("aria-hidden", "false");

    if (navClose) navClose.focus();
  }

  function closeNav(options) {
    if (!nav || !navToggle) return;

    const restoreFocus = !options || options.restoreFocus !== false;
    nav.classList.remove("is-open");
    body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    setNavAria();

    if (restoreFocus && mobileQuery.matches && lastFocused instanceof HTMLElement) {
      lastFocused.focus();
    }
  }

  if (navToggle) navToggle.addEventListener("click", openNav);
  if (navClose) navClose.addEventListener("click", function () { closeNav(); });

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      if (mobileQuery.matches) closeNav({ restoreFocus: false });
    });
  });

  document.addEventListener("keydown", function (event) {
    if (!nav || !nav.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeNav();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = Array.from(
      nav.querySelectorAll("a[href], button:not([disabled])")
    ).filter(function (element) {
      return element.offsetWidth > 0 && element.offsetHeight > 0;
    });

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (mobileQuery.addEventListener) {
    mobileQuery.addEventListener("change", function () {
      closeNav({ restoreFocus: false });
      setNavAria();
    });
  }

  setNavAria();

  /* -------------------------------- Theme ---------------------------------- */
  function syncThemeButton() {
    if (!themeToggle) return;

    const isDark = root.dataset.theme === "dark";
    themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
  }

  function syncThemeColor(theme) {
    const color = theme === "dark" ? "#0e0e0c" : "#f2efe8";
    const metas = document.querySelectorAll('meta[name="theme-color"]');

    metas.forEach(function (meta, index) {
      if (index === 0) {
        meta.setAttribute("content", color);
        meta.removeAttribute("media");
      } else {
        meta.remove();
      }
    });
  }

  function applyTheme(theme, persist) {
    root.dataset.theme = theme;

    if (persist) {
      try {
        localStorage.setItem("theme", theme);
      } catch (error) {
        /* Storage can be unavailable; theme still applies for this visit. */
      }
    }

    syncThemeButton();
    syncThemeColor(theme);
  }

  syncThemeButton();
  syncThemeColor(root.dataset.theme);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
    });
  }

  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemThemeChange = function (event) {
    let saved = null;
    try {
      saved = localStorage.getItem("theme");
    } catch (error) {
      saved = null;
    }
    if (!saved) applyTheme(event.matches ? "dark" : "light", false);
  };

  if (systemTheme.addEventListener) {
    systemTheme.addEventListener("change", onSystemThemeChange);
  }

  /* ---------------------------- Header state ------------------------------- */
  let ticking = false;

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateHeader();

  /* ------------------------------ Scroll spy ------------------------------- */
  const sections = Array.from(
    document.querySelectorAll(
      "#about, #skills, #education, #projects, #contact"
    )
  );

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      const href = link.getAttribute("href");
      if (href === "#" + id) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveLink(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -52% 0px", threshold: 0 }
    );

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* ----------------------------- Scroll reveals ---------------------------- */
  const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));

  if (revealElements.length) {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-revealed");
      });
    } else {
      const revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;

            const delay = Number(entry.target.dataset.delay || 0);
            entry.target.style.setProperty("--reveal-delay", delay + "ms");
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
      );

      revealElements.forEach(function (element) { revealObserver.observe(element); });
    }
  }

  /* ------------------------------ Contact form ----------------------------- */
  const form = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  function setFormStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = "form__status";
    if (type) formStatus.classList.add("is-" + type);
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const honeypot = form.querySelector("#company");
      if (honeypot && honeypot.value) return;

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (typeof window.emailjs === "undefined" || !window.emailjs.sendForm) {
        setFormStatus(
          "The form is unavailable right now. Please reach out on Facebook or Instagram.",
          "error"
        );
        return;
      }

      const button = form.querySelector('button[type="submit"]');
      const buttonText = button ? button.querySelector(".form__submit-text") : null;

      if (button) button.disabled = true;
      if (buttonText) buttonText.textContent = "Sending…";
      setFormStatus("Sending your message…", null);
      form.setAttribute("aria-busy", "true");

      window.emailjs
        .sendForm(
          "service_janu1aq",
          "template_ey8qvt3",
          form,
          "ufTXqxlj373_a0f3F"
        )
        .then(function () {
          form.reset();
          setFormStatus("Message sent. Thank you — I'll get back to you.", "success");
        })
        .catch(function (error) {
          console.error("EmailJS submission failed:", error);
          setFormStatus(
            "Your message could not be sent. Please try again or use Facebook or Instagram.",
            "error"
          );
        })
        .finally(function () {
          if (button) button.disabled = false;
          if (buttonText) buttonText.textContent = "Send message";
          form.removeAttribute("aria-busy");
        });
    });

    form.addEventListener("input", function () {
      if (formStatus && formStatus.classList.contains("is-error")) {
        setFormStatus("", null);
      }
    });
  }

  /* ----------------------------- Project previews -------------------------- */
  const previewDialogs = Array.from(document.querySelectorAll(".preview-dialog"));
  let previewTrigger = null;

  function showPreviewSlide(dialog, index) {
    const slides = Array.from(dialog.querySelectorAll("[data-preview-slide]"));
    if (!slides.length) return;

    const next = ((index % slides.length) + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      if (slideIndex === next) {
        slide.removeAttribute("hidden");
      } else {
        slide.setAttribute("hidden", "");
      }
    });

    const counter = dialog.querySelector("[data-preview-count]");
    if (counter) counter.textContent = next + 1 + " / " + slides.length;
    dialog.dataset.slide = String(next);
  }

  if (previewDialogs.length) {
    document.querySelectorAll("[data-preview-open]").forEach(function (button) {
      button.addEventListener("click", function () {
        const dialog = document.getElementById("preview-" + button.dataset.previewOpen);
        if (!dialog || typeof dialog.showModal !== "function") return;

        previewTrigger = button;
        showPreviewSlide(dialog, 0);
        dialog.showModal();
        body.classList.add("preview-open");

        dialog.querySelectorAll("img").forEach(function (image) {
          image.loading = "eager";
        });

        const close = dialog.querySelector("[data-preview-close]");
        if (close) close.focus();
      });
    });

    previewDialogs.forEach(function (dialog) {
      const close = dialog.querySelector("[data-preview-close]");

      if (close) {
        close.addEventListener("click", function () {
          dialog.close();
        });
      }

      dialog.querySelectorAll("[data-preview-prev], [data-preview-next]").forEach(function (button) {
        button.addEventListener("click", function () {
          const current = Number(dialog.dataset.slide || 0);
          const direction = button.hasAttribute("data-preview-next") ? 1 : -1;
          showPreviewSlide(dialog, current + direction);
        });
      });

      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });

      dialog.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

        event.preventDefault();
        const current = Number(dialog.dataset.slide || 0);
        showPreviewSlide(dialog, current + (event.key === "ArrowRight" ? 1 : -1));
      });

      dialog.addEventListener("close", function () {
        const trigger = previewTrigger;
        body.classList.remove("preview-open");
        showPreviewSlide(dialog, 0);
        previewTrigger = null;

        if (trigger instanceof HTMLElement) {
          window.requestAnimationFrame(function () {
            trigger.focus();
          });
        }
      });
    });
  }

  /* ----------------------------- Copyright year ---------------------------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
