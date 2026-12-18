/* ==========================================================================
   Full Stack Developer ePortfolio — Site-wide JavaScript
   CET138 Full Stack Development, Assignment 1
   --------------------------------------------------------------------------
   This file holds the behaviour that every page shares:

   1.  Theme switching (dark / light) with localStorage persistence
   2.  Active navigation link marking
   3.  Copy-to-clipboard buttons on code blocks
   4.  Lightweight syntax highlighting
   5.  Scroll reveal animations (IntersectionObserver)
   6.  Reading progress bar
   7.  Back-to-top button
   8.  Footer year stamp

   The demos for each topic live in js/demos.js so that the shared logic
   stays separate from the per-topic example code.

   Everything is wrapped in an IIFE (Immediately Invoked Function
   Expression) so that none of these variables leak into the global scope
   and clash with other scripts.
   ========================================================================== */

(function () {
  "use strict"; // catches silent mistakes such as using undeclared variables

  /* ========================================================================
     1. THEME SWITCHING
     ------------------------------------------------------------------------
     The theme is stored as a data-theme attribute on <html>. The CSS reads
     that attribute and swaps every colour variable, so JavaScript only has
     to change one attribute rather than restyle anything itself.

     The chosen theme is saved in localStorage, which keeps data in the
     browser between visits, so the preference survives a page reload.
     ===================================================================== */

  var STORAGE_KEY = "fsportfolio-theme";

  /**
   * Work out which theme to start with.
   * Order of preference: a saved choice, then the operating system setting,
   * then light as the final fallback.
   * @returns {string} "dark" or "light"
   */
  function getInitialTheme() {
    var saved = null;

    // localStorage can throw in private browsing modes, so guard it.
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (err) {
      saved = null;
    }

    if (saved === "dark" || saved === "light") {
      return saved;
    }

    // window.matchMedia lets JavaScript read a CSS media query result.
    if (window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }

    return "light";
  }

  /**
   * Apply a theme to the page and update the toggle button.
   * @param {string} theme - "dark" or "light"
   */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    var toggle = document.querySelector("[data-theme-toggle]");
    if (toggle) {
      // The icon shows what clicking will do next, not the current state.
      toggle.textContent = theme === "dark" ? "☀" : "☾";
      toggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (err) {
      /* Saving failed (private mode). The theme still applies for this visit. */
    }
  }

  function initTheme() {
    applyTheme(getInitialTheme());

    var toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;

    // addEventListener attaches a function that runs when the event fires.
    toggle.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }


  /* ========================================================================
     2. ACTIVE NAVIGATION LINK
     ------------------------------------------------------------------------
     Each page marks its own nav link with aria-current="page" in the HTML.
     This function is a safety net: it compares the current filename with
     each link's href and sets the attribute if the HTML missed it. Using
     aria-current rather than a plain CSS class means screen readers also
     announce which page is active.
     ===================================================================== */

  function initActiveNav() {
    // window.location.pathname gives the path of the current page.
    var path = window.location.pathname.split("/").pop() || "index.html";
    var links = document.querySelectorAll(".site-nav .nav-link");

    links.forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href) return;
      if (href.split("/").pop() === path) {
        link.setAttribute("aria-current", "page");
      }
    });
  }


  /* ========================================================================
     3. COPY-TO-CLIPBOARD BUTTONS
     ------------------------------------------------------------------------
     Every .code-wrap gets a button in its header. Clicking it copies the
     code text using the Clipboard API, then gives visual confirmation and
     resets after two seconds.
     ===================================================================== */

  function initCopyButtons() {
    var buttons = document.querySelectorAll(".copy-btn");

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        // closest() walks up the DOM tree to the nearest matching ancestor.
        var wrap = btn.closest(".code-wrap");
        var code = wrap ? wrap.querySelector("code") : null;
        if (!code) return;

        // textContent gives the plain text, ignoring the highlight <span>s.
        var text = code.textContent;

        function confirmCopy() {
          var original = btn.textContent;
          btn.textContent = "Copied";
          btn.classList.add("copied");
          // setTimeout schedules a function to run after a delay in ms.
          setTimeout(function () {
            btn.textContent = original;
            btn.classList.remove("copied");
          }, 2000);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          // The Clipboard API returns a Promise, so .then() runs on success.
          navigator.clipboard.writeText(text).then(confirmCopy, function () {
            btn.textContent = "Press Ctrl+C";
          });
        } else {
          // Fallback for older browsers: select the text in a hidden field.
          var temp = document.createElement("textarea");
          temp.value = text;
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          try {
            document.execCommand("copy");
            confirmCopy();
          } catch (err) {
            btn.textContent = "Press Ctrl+C";
          }
          document.body.removeChild(temp);
        }
      });
    });
  }


  /* ========================================================================
     4. LIGHTWEIGHT SYNTAX HIGHLIGHTING
     ------------------------------------------------------------------------
     Rather than loading a highlighting library, this walks each code block
     and wraps tags, attributes, strings, comments, keywords and numbers in
     <span> elements that the CSS colours.

     It works on the escaped HTML text, so the code samples themselves are
     never executed. Placeholders protect already-wrapped sections from
     being matched a second time by a later rule.
     ===================================================================== */

  function highlight(raw, language) {
    var store = [];

    // Park a finished piece of markup so later patterns cannot touch it.
    function park(html) {
      store.push(html);
      return "\u0000" + (store.length - 1) + "\u0000";
    }

    var text = raw;

    if (language === "html") {
      // Comments first, because they can contain anything.
      text = text.replace(/&lt;!--[\s\S]*?--&gt;/g, function (m) {
        return park('<span class="tok-comment">' + m + "</span>");
      });

      // Whole tags, including their attributes.
      text = text.replace(/&lt;\/?[a-zA-Z][\w-]*(?:\s[^&]*?)?\/?&gt;/g,
        function (tag) {
          var inner = tag
            // attribute="value"
            .replace(/([\w-]+)(=)(&quot;.*?&quot;|".*?")/g, function (m, name, eq, val) {
              return '<span class="tok-attr">' + name + "</span>" + eq +
                     '<span class="tok-string">' + val + "</span>";
            })
            // the tag name itself
            .replace(/(&lt;\/?)([a-zA-Z][\w-]*)/, function (m, open, name) {
              return open + '<span class="tok-tag">' + name + "</span>";
            });
          return park(inner);
        });

    } else if (language === "css") {
      text = text.replace(/\/\*[\s\S]*?\*\//g, function (m) {
        return park('<span class="tok-comment">' + m + "</span>");
      });
      // property: value
      text = text.replace(/([-a-zA-Z]+)(\s*:\s*)([^;{}\n]+)/g,
        function (m, prop, sep, val) {
          return park('<span class="tok-prop">' + prop + "</span>" + sep +
                      '<span class="tok-string">' + val + "</span>");
        });

    } else {
      // JavaScript
      text = text.replace(/\/\/[^\n]*/g, function (m) {
        return park('<span class="tok-comment">' + m + "</span>");
      });
      text = text.replace(/\/\*[\s\S]*?\*\//g, function (m) {
        return park('<span class="tok-comment">' + m + "</span>");
      });
      text = text.replace(/(&quot;[^&]*?&quot;|'[^']*?'|`[^`]*?`)/g, function (m) {
        return park('<span class="tok-string">' + m + "</span>");
      });
      text = text.replace(
        /\b(const|let|var|function|return|if|else|for|while|of|in|new|class|this|true|false|null|undefined|typeof|document|window|console|try|catch|break|continue|switch|case|default)\b/g,
        function (m) {
          return park('<span class="tok-keyword">' + m + "</span>");
        });
      text = text.replace(/\b(\d+\.?\d*)\b/g, function (m) {
        return park('<span class="tok-number">' + m + "</span>");
      });
    }

    // Put the parked markup back in place.
    return text.replace(/\u0000(\d+)\u0000/g, function (m, index) {
      return store[Number(index)];
    });
  }

  function initHighlighting() {
    var blocks = document.querySelectorAll(".code-wrap code[data-lang]");

    blocks.forEach(function (block) {
      var language = block.getAttribute("data-lang");
      // innerHTML here is the already-escaped source written in the page.
      block.innerHTML = highlight(block.innerHTML, language);
    });
  }


  /* ========================================================================
     5. SCROLL REVEAL
     ------------------------------------------------------------------------
     IntersectionObserver reports when an element enters the viewport. It is
     far cheaper than listening to every scroll event, because the browser
     does the work natively.
     ===================================================================== */

  function initReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    // If the browser is old, or the user asked for reduced motion, just show
    // everything immediately rather than leaving content invisible.
    var reduceMotion = window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!("IntersectionObserver" in window) || reduceMotion) {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          // Each element only needs to animate once.
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    targets.forEach(function (el) { observer.observe(el); });
  }


  /* ========================================================================
     6. READING PROGRESS BAR  +  7. BACK TO TOP
     ------------------------------------------------------------------------
     Both react to scrolling, so they share one throttled handler.
     requestAnimationFrame keeps the work in step with the browser's paint
     cycle instead of firing dozens of times per second.
     ===================================================================== */

  function initScrollEffects() {
    var fill = document.querySelector(".progress-rail__fill");
    var toTop = document.querySelector(".to-top");
    if (!fill && !toTop) return;

    var ticking = false;

    function update() {
      var scrolled = window.scrollY || document.documentElement.scrollTop;
      var height = document.documentElement.scrollHeight - window.innerHeight;

      if (fill) {
        var percent = height > 0 ? (scrolled / height) * 100 : 0;
        fill.style.width = percent.toFixed(1) + "%";
      }

      if (toTop) {
        toTop.classList.toggle("show", scrolled > 520);
      }

      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    update();
  }


  /* ========================================================================
     8. FOOTER YEAR
     ------------------------------------------------------------------------
     Writes the current year so the footer never goes out of date.
     ===================================================================== */

  function initYear() {
    var slots = document.querySelectorAll("[data-year]");
    var year = new Date().getFullYear();
    slots.forEach(function (slot) { slot.textContent = year; });
  }


  /* ========================================================================
     START UP
     ------------------------------------------------------------------------
     DOMContentLoaded fires once the HTML is parsed and the elements exist.
     Running before that point would mean querySelector finds nothing.

     The theme is applied straight away rather than waiting, so the page does
     not flash white before switching to dark.
     ===================================================================== */

  applyTheme(getInitialTheme());

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initActiveNav();
    initCopyButtons();
    initHighlighting();
    initReveal();
    initScrollEffects();
    initYear();
  });
})();
