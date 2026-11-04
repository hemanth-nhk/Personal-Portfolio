(function () {
  "use strict";

  var EMAIL = "nallurihemanth1205@gmail.com";

  /* -------------------------------------------------------------
     1. Theme toggle: saved choice, else system preference
     ------------------------------------------------------------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById("themeToggle");
  var themeLabel = document.getElementById("themeLabel");

  function readTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }
  function saveTheme(value) {
    try { localStorage.setItem("theme", value); } catch (e) { /* storage unavailable */ }
  }
  function applyTheme(theme) {
    root.setAttribute("data-bs-theme", theme);
    var dark = theme === "dark";
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      themeBtn.setAttribute("title", dark ? "Switch to light theme" : "Switch to dark theme");
    }
    if (themeLabel) {
      themeLabel.textContent = dark ? "Light" : "Dark";
    }
  }

  var saved = readTheme();
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      saveTheme(next);
    });
  }

  /* -------------------------------------------------------------
     2. Project filter
     ------------------------------------------------------------- */
  var filters = document.querySelectorAll("[data-filter]");
  var items = document.querySelectorAll("#projList .proj");
  var emptyMsg = document.getElementById("emptyMsg");

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var tag = btn.getAttribute("data-filter");
      var shown = 0;
      filters.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b === btn));
      });
      items.forEach(function (item) {
        var tags = (item.getAttribute("data-tags") || "").split(" ");
        var match = tag === "all" || tags.indexOf(tag) !== -1;
        item.hidden = !match;
        if (match) shown += 1;
      });
      if (emptyMsg) emptyMsg.hidden = shown !== 0;
    });
  });

  /* -------------------------------------------------------------
     4. One-click Copy Email Handlers
     ------------------------------------------------------------- */
  function setupCopyButton(btn) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      var emailToCopy = btn.getAttribute("data-email") || EMAIL;
      var label = btn.querySelector(".copy-label") || btn;
      var originalText = label.textContent;

      function onCopied() {
        btn.classList.add("copied");
        label.textContent = "Copied!";
        setTimeout(function () {
          btn.classList.remove("copied");
          label.textContent = originalText;
        }, 2200);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(emailToCopy).then(onCopied).catch(function () {
          fallbackCopy(emailToCopy, onCopied);
        });
      } else {
        fallbackCopy(emailToCopy, onCopied);
      }
    });
  }

  function fallbackCopy(text, callback) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      if (callback) callback();
    } catch (err) {
      /* copy unpermitted */
    }
    document.body.removeChild(ta);
  }

  setupCopyButton(document.getElementById("copyEmailBtn"));
  setupCopyButton(document.getElementById("copyEmailFormBtn"));

  /* -------------------------------------------------------------
     5. Active Nav Link Scrollspy (IntersectionObserver)
     ------------------------------------------------------------- */
  var navLinks = document.querySelectorAll(".navbar-nav .nav-link");
  var sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window && sections.length > 0) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.getAttribute("id");
          navLinks.forEach(function (link) {
            var href = link.getAttribute("href");
            link.classList.toggle("active", href === "#" + id);
          });
        }
      });
    }, { rootMargin: "-25% 0px -55% 0px" });

    sections.forEach(function (sec) {
      observer.observe(sec);
    });
  }

  /* -------------------------------------------------------------
     6. Contact form: validate, then open a pre-filled email
     ------------------------------------------------------------- */
  var form = document.getElementById("contactForm");
  var status = document.getElementById("formStatus");

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      form.classList.add("was-validated");
      if (!form.checkValidity()) {
        if (status) status.textContent = "Fix the highlighted fields and try again.";
        return;
      }
      var name = form.elements.name.value.trim();
      var from = form.elements.email.value.trim();
      var message = form.elements.message.value.trim();
      var subject = "Portfolio inquiry from " + name;
      var body = message + "\n\nFrom: " + name + " (" + from + ")";
      window.location.href = "mailto:" + EMAIL +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      if (status) {
        status.textContent = "Your email client should open with your message ready to send. If it does not, email " + EMAIL + ".";
      }
    });
  }

  /* -------------------------------------------------------------
     7. Mobile navigation auto-close on link tap
     ------------------------------------------------------------- */
  var navMenu = document.getElementById("nav");
  if (navMenu) {
    navMenu.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        if (typeof bootstrap !== "undefined" && window.innerWidth < 768) {
          var collapseInstance = bootstrap.Collapse.getInstance(navMenu);
          if (collapseInstance) {
            collapseInstance.hide();
          }
        }
      });
    });
  }
})();
