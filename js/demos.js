/* ==========================================================================
   Full Stack Developer ePortfolio — Interactive demonstrations
   CET138 Full Stack Development, Assignment 1
   --------------------------------------------------------------------------
   This file contains the code behind every live example in the portfolio.
   It is kept separate from js/script.js so that the site-wide behaviour
   (theme, navigation, code copying) stays apart from the per-topic demos.

   Every demo follows the same defensive pattern:

       var el = document.getElementById("something");
       if (!el) return;          // this page does not contain this demo

   Because all six pages load this one file, each initialiser has to check
   whether its own elements are present before doing anything. Without that
   check the script would throw an error on every page that lacks the demo,
   and any demo further down the file would never run.

   Contents
   S1.1  Architecture diagram          (full-stack.html)
   S1.2  Request / response trace      (full-stack.html)
   S2.1  Live HTML playground          (html.html)
   S3.4  Box model visualiser          (css.html)
   S3.5  Flexbox playground            (css.html)
   S3.6  Grid layout switcher          (css.html)
   S4.1  Breakpoint readout            (bootstrap.html)
   S5.1  Language fundamentals console (javascript.html)
   S5.2  Counter                       (javascript.html)
   S5.3  Calculator                    (javascript.html)
   S5.4  To-do list                    (javascript.html)
   S5.5  DOM manipulation sandbox      (javascript.html)
   S5.6  Custom form validation        (javascript.html)
   ========================================================================== */

(function () {
  "use strict";

  /* ========================================================================
     SHARED HELPERS
     ===================================================================== */

  /**
   * Shorthand for document.getElementById.
   * @param {string} id
   * @returns {HTMLElement|null}
   */
  function byId(id) {
    return document.getElementById(id);
  }

  /**
   * Escape characters that have meaning in HTML.
   * Used before putting user-supplied text into innerHTML, so that typing
   * "<script>" into a demo displays those characters instead of creating a
   * real element. This is the basic defence against cross-site scripting.
   * @param {string} text
   * @returns {string}
   */
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }


  /* ========================================================================
     S1.1 — INTERACTIVE ARCHITECTURE DIAGRAM
     ------------------------------------------------------------------------
     Clicking a tier shows a description of that tier. The content lives in a
     JavaScript object keyed by tier name. Storing the data separately from
     the markup means adding a fourth tier would be one new entry here rather
     than a rewrite of the display logic.
     ===================================================================== */

  var TIER_INFO = {
    frontend: {
      title: "Frontend — the client side",
      body: "Runs inside the user's own browser, built from HTML, CSS and " +
            "JavaScript. It is responsible for presenting information and " +
            "collecting input. It holds no secrets, because every file it " +
            "uses has been downloaded to the user's machine where it can be " +
            "read and altered.",
      talks: "Talks to: the backend only, by sending HTTP requests."
    },
    backend: {
      title: "Backend — the server side",
      body: "Runs on a server the user cannot reach directly, written in a " +
            "language such as Node.js, Python, PHP or C#. It authenticates " +
            "users, applies the rules of the application, validates every " +
            "input again, and is the only tier permitted to touch the database.",
      talks: "Talks to: the frontend (answering requests) and the database " +
             "(reading and writing data)."
    },
    database: {
      title: "Database — persistent storage",
      body: "Managed by dedicated software such as MySQL, PostgreSQL or " +
            "MongoDB. It stores data so that it survives after the browser " +
            "closes, searches it efficiently, and keeps records consistent " +
            "when several users change things at the same time.",
      talks: "Talks to: the backend only. A browser never connects to a " +
             "database directly."
    }
  };

  function initArchitecture() {
    var detail = byId("archDetail");
    if (!detail) return;

    var tiers = document.querySelectorAll(".arch-tier");

    function show(name) {
      var info = TIER_INFO[name];
      if (!info) return;

      detail.innerHTML =
        "<h4>" + info.title + "</h4>" +
        "<p>" + info.body + "</p>" +
        '<p style="margin-bottom:0;font-size:0.86rem;color:var(--text-faint);">' +
        "<strong>" + info.talks + "</strong></p>";

      // Update every button so exactly one is marked active. aria-pressed
      // keeps assistive technology informed about which option is selected.
      tiers.forEach(function (btn) {
        var isThisOne = btn.getAttribute("data-tier") === name;
        btn.classList.toggle("is-active", isThisOne);
        btn.setAttribute("aria-pressed", isThisOne ? "true" : "false");
      });
    }

    tiers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        show(btn.getAttribute("data-tier"));
      });
    });

    show("frontend"); // start with something on screen
  }


  /* ========================================================================
     S1.2 — REQUEST / RESPONSE TRACE
     ------------------------------------------------------------------------
     Writes a sequence of log lines with a delay between each, so the order
     of events is visible rather than appearing all at once.

     setTimeout is used rather than a loop containing a pause, because
     JavaScript is single-threaded: a blocking wait would freeze the page.
     ===================================================================== */

  var TRACE_SUCCESS = [
    { who: "BROWSER",  tier: "browser", text: 'User types "Revise CET138" and clicks Save' },
    { who: "BROWSER",  tier: "browser", text: "Frontend checks the field is not empty — it passes" },
    { who: "BROWSER",  tier: "browser", text: 'POST /api/tasks  { "title": "Revise CET138" }' },
    { who: "SERVER",   tier: "server",  text: "Request received. Checking the session token" },
    { who: "SERVER",   tier: "server",  text: "Token valid — user #42 is signed in" },
    { who: "SERVER",   tier: "server",  text: "Validating the title again, server-side — it passes" },
    { who: "DATABASE", tier: "db",      text: "INSERT INTO tasks (title, user_id) VALUES (?, ?)" },
    { who: "DATABASE", tier: "db",      text: "Row written. New id = 318" },
    { who: "SERVER",   tier: "server",  text: '201 Created  { "id": 318, "title": "Revise CET138" }' },
    { who: "BROWSER",  tier: "browser", text: "Response received. Adding the item to the list" },
    { who: "BROWSER",  tier: "browser", text: "Done — the page updated without reloading" }
  ];

  var TRACE_FAILURE = [
    { who: "BROWSER",  tier: "browser", text: "A crafted request is sent with an empty title" },
    { who: "BROWSER",  tier: "browser", text: 'POST /api/tasks  { "title": "" }' },
    { who: "SERVER",   tier: "server",  text: "Request received. Session token is valid" },
    { who: "SERVER",   tier: "server",  text: "Validating the title — it is empty. Rejecting" },
    { who: "SERVER",   tier: "server",  text: '400 Bad Request  { "error": "Title is required" }' },
    { who: "DATABASE", tier: "db",      text: "(never contacted — nothing was written)" },
    { who: "BROWSER",  tier: "browser", text: "Error shown to the user. No data was stored" }
  ];

  function initTrace() {
    var log = byId("traceLog");
    if (!log) return;

    var runBtn = byId("traceRun");
    var failBtn = byId("traceFail");
    var clearBtn = byId("traceClear");

    // Holds the pending timers so a new run can cancel the previous one.
    var timers = [];

    function clearLog() {
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
      log.innerHTML = "";
    }

    function run(steps) {
      clearLog();

      steps.forEach(function (step, index) {
        var timer = setTimeout(function () {
          var line = document.createElement("div");
          line.className = "trace-line is-" + step.tier;

          var num = document.createElement("span");
          num.className = "trace-step";
          // padStart puts a leading zero on single-digit numbers so the
          // column stays aligned.
          num.textContent = String(index + 1).padStart(2, "0");

          var who = document.createElement("span");
          who.className = "trace-who";
          who.textContent = step.who;

          // textContent rather than innerHTML: the braces and quotes in the
          // JSON examples are shown literally instead of being parsed.
          var msg = document.createElement("span");
          msg.textContent = step.text;

          line.appendChild(num);
          line.appendChild(who);
          line.appendChild(msg);
          log.appendChild(line);

          log.scrollTop = log.scrollHeight; // keep the newest line in view
        }, index * 420);

        timers.push(timer);
      });
    }

    if (runBtn)   runBtn.addEventListener("click", function () { run(TRACE_SUCCESS); });
    if (failBtn)  failBtn.addEventListener("click", function () { run(TRACE_FAILURE); });
    if (clearBtn) clearBtn.addEventListener("click", clearLog);
  }


  /* ========================================================================
     S2.1 — LIVE HTML PLAYGROUND
     ------------------------------------------------------------------------
     Copies the textarea's contents into a sandboxed iframe using srcdoc, so
     the markup is rendered as a real document.

     The iframe carries a bare sandbox attribute, which removes every
     permission including script execution, so nothing typed in can affect
     the portfolio page around it.

     The update is debounced: rather than rebuilding the iframe on every
     keystroke, it waits until typing pauses for 300ms.
     ===================================================================== */

  function initPlayground() {
    var input = byId("pgInput");
    var output = byId("pgOutput");
    if (!input || !output) return;

    var debounceTimer = null;

    function update() {
      // A small stylesheet so the preview is readable rather than raw
      // browser defaults on a white background.
      var styles =
        "<style>" +
        "body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;" +
        "line-height:1.65;color:#0f172a;padding:14px;margin:0;}" +
        "h1,h2,h3{line-height:1.25;margin-top:0;}" +
        "a{color:#4f46e5;}" +
        "blockquote{border-left:3px solid #cbd5e1;margin-left:0;padding-left:14px;color:#52607a;}" +
        "table{border-collapse:collapse;}" +
        "th,td{border:1px solid #cbd5e1;padding:6px 10px;text-align:left;}" +
        "input,select,textarea,button{font:inherit;padding:4px 8px;margin:2px 0;}" +
        "</style>";

      output.srcdoc = styles + input.value;
    }

    input.addEventListener("input", function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(update, 300);
    });

    update(); // render the starting example
  }


  /* ========================================================================
     S3.4 — BOX MODEL VISUALISER
     ------------------------------------------------------------------------
     Three sliders set the margin, border and padding of nested boxes, and
     the generated CSS plus the resulting total size are reported.

     The values are applied with element.style — an inline style — because
     they are calculated at runtime and cannot be known when the stylesheet
     is written. This is the one legitimate use of inline styles, as noted in
     Section 3.2 of the portfolio.
     ===================================================================== */

  function initBoxModel() {
    var marginBox = byId("bmMarginBox");
    if (!marginBox) return;

    var borderBox  = byId("bmBorderBox");
    var paddingBox = byId("bmPaddingBox");
    var contentBox = byId("bmContentBox");
    var codeOut    = byId("bmCode");

    var sliders = {
      margin:  { input: byId("bmMargin"),  out: byId("bmMarginOut") },
      border:  { input: byId("bmBorder"),  out: byId("bmBorderOut") },
      padding: { input: byId("bmPadding"), out: byId("bmPaddingOut") }
    };

    function update() {
      var m = Number(sliders.margin.input.value);
      var b = Number(sliders.border.input.value);
      var p = Number(sliders.padding.input.value);

      // Show each current value next to its slider label
      sliders.margin.out.textContent  = m + "px";
      sliders.border.out.textContent  = b + "px";
      sliders.padding.out.textContent = p + "px";

      // Each layer is drawn as padding on the box outside it, which is what
      // makes the four regions visible as separate coloured bands.
      marginBox.style.padding  = m + "px";
      borderBox.style.borderWidth = b + "px";
      paddingBox.style.padding = p + "px";

      // Work out the real measurements. offsetWidth includes the content,
      // padding and border, but not the margin.
      var contentWidth = contentBox.offsetWidth;
      var borderBoxWidth = contentWidth + (p * 2) + (b * 2);
      var totalSpace = borderBoxWidth + (m * 2);

      codeOut.textContent =
        ".box {\n" +
        "  margin:  " + m + "px;\n" +
        "  border:  " + b + "px solid;\n" +
        "  padding: " + p + "px;\n" +
        "}\n\n" +
        "/* content ...... " + contentWidth + "px\n" +
        "   + padding ×2 .. " + (p * 2) + "px\n" +
        "   + border ×2 ... " + (b * 2) + "px\n" +
        "   = element ..... " + borderBoxWidth + "px\n" +
        "   + margin ×2 ... " + (m * 2) + "px\n" +
        "   = total ....... " + totalSpace + "px\n\n" +
        "   element = the box you can see\n" +
        "   total   = the space it takes up */";
    }

    // Object.keys turns the sliders object into an array of its key names so
    // the same listener can be attached to all three.
    Object.keys(sliders).forEach(function (key) {
      sliders[key].input.addEventListener("input", update);
    });

    update();
  }


  /* ========================================================================
     S3.5 — FLEXBOX PLAYGROUND
     ------------------------------------------------------------------------
     Four dropdowns set flex properties on a container and the generated CSS
     is displayed, so the relationship between the code and the result is
     explicit.
     ===================================================================== */

  function initFlexbox() {
    var stage = byId("flexStage");
    if (!stage) return;

    var controls = {
      "flex-direction":  byId("flexDirection"),
      "justify-content": byId("flexJustify"),
      "align-items":     byId("flexAlign"),
      "flex-wrap":       byId("flexWrap")
    };

    var codeOut = byId("flexCode");

    function update() {
      var lines = [];

      Object.keys(controls).forEach(function (property) {
        var value = controls[property].value;
        // setProperty takes the CSS property name with its hyphens, which
        // avoids converting every name to camelCase by hand.
        stage.style.setProperty(property, value);
        lines.push("  " + property + ": " + value + ";");
      });

      codeOut.textContent =
        ".container {\n" +
        "  display: flex;\n" +
        lines.join("\n") + "\n" +
        "  gap: 0.6rem;\n" +
        "}";
    }

    Object.keys(controls).forEach(function (property) {
      controls[property].addEventListener("change", update);
    });

    update();
  }


  /* ========================================================================
     S3.6 — GRID LAYOUT SWITCHER
     ------------------------------------------------------------------------
     Changes the number of grid columns and reports the CSS, showing how the
     items reflow because their positions are described relative to the grid
     rather than in fixed sizes.
     ===================================================================== */

  function initGrid() {
    var stage = byId("gridStage");
    if (!stage) return;

    var buttons = document.querySelectorAll("[data-grid-cols]");
    var codeOut = byId("gridCode");
    var mainCell = stage.querySelector(".grid-cell--main");

    function setColumns(count) {
      stage.style.gridTemplateColumns = "repeat(" + count + ", 1fr)";

      // The main area should fill the row apart from the sidebar, so its
      // span has to change with the column count.
      if (mainCell) {
        mainCell.style.gridColumn = "span " + Math.max(1, count - 1);
      }

      buttons.forEach(function (btn) {
        var isThisOne = Number(btn.getAttribute("data-grid-cols")) === count;
        btn.classList.toggle("demo-btn--primary", isThisOne);
      });

      codeOut.textContent =
        ".layout {\n" +
        "  display: grid;\n" +
        "  grid-template-columns: repeat(" + count + ", 1fr);\n" +
        "  grid-auto-rows: 72px;\n" +
        "  gap: 0.6rem;\n" +
        "}\n\n" +
        ".header  { grid-column: 1 / -1; }\n" +
        ".sidebar { grid-row: span 2; }\n" +
        ".main    { grid-column: span " + Math.max(1, count - 1) + ";\n" +
        "           grid-row: span 2; }\n" +
        ".footer  { grid-column: 1 / -1; }";
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setColumns(Number(btn.getAttribute("data-grid-cols")));
      });
    });

    setColumns(4);
  }


  /* ========================================================================
     S4.1 — BREAKPOINT READOUT
     ------------------------------------------------------------------------
     Reports the viewport width and highlights which Bootstrap breakpoint is
     currently active, so the grid demo's behaviour can be matched to a
     specific width rather than guessed at.

     The resize handler is throttled with requestAnimationFrame, because
     resize fires continuously while a window is being dragged.
     ===================================================================== */

  function initBreakpoint() {
    var widthEl = byId("bpWidth");
    if (!widthEl) return;

    var chips = document.querySelectorAll(".bp-chip");

    // Bootstrap 5's breakpoint minimum widths, largest first so the first
    // match found is the active one.
    var BREAKPOINTS = [
      { name: "xxl", min: 1400 },
      { name: "xl",  min: 1200 },
      { name: "lg",  min: 992 },
      { name: "md",  min: 768 },
      { name: "sm",  min: 576 },
      { name: "xs",  min: 0 }
    ];

    var ticking = false;

    function update() {
      var width = window.innerWidth;
      widthEl.textContent = width + "px";

      var active = "xs";
      for (var i = 0; i < BREAKPOINTS.length; i++) {
        if (width >= BREAKPOINTS[i].min) {
          active = BREAKPOINTS[i].name;
          break; // the list is ordered, so the first match is the answer
        }
      }

      chips.forEach(function (chip) {
        chip.classList.toggle("is-on",
          chip.getAttribute("data-bp") === active);
      });

      ticking = false;
    }

    window.addEventListener("resize", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();
  }


  /* ========================================================================
     S5.1 — LANGUAGE FUNDAMENTALS CONSOLE
     ------------------------------------------------------------------------
     Each button runs a small piece of real code and prints the real result,
     rather than displaying a stored answer. That is the point: the output is
     evidence, so it has to be produced by evaluation.
     ===================================================================== */

  function initJsConsole() {
    var out = byId("jsConsole");
    if (!out) return;

    /**
     * Print one line to the panel.
     * @param {string} label - the expression being demonstrated
     * @param {*} value - its result, or undefined for a plain note
     */
    function print(label, value) {
      var line = document.createElement("div");
      line.className = "out-line";

      if (arguments.length < 2) {
        line.innerHTML = '<span class="out-label">' +
                         escapeHtml(label) + "</span>";
      } else {
        // typeof is shown as well as the value, because knowing a result is
        // the string "5" rather than the number 5 is usually the lesson.
        line.innerHTML =
          escapeHtml(label) +
          '<span class="out-label">  →  </span>' +
          '<span class="out-val">' + escapeHtml(format(value)) + "</span>" +
          '<span class="out-label">  (' + typeof value + ")</span>";
      }

      out.appendChild(line);
      out.scrollTop = out.scrollHeight;
    }

    /**
     * Turn any value into readable text.
     * JSON.stringify is used for arrays and objects so their contents show,
     * rather than the useless "[object Object]".
     */
    function format(value) {
      if (typeof value === "string") return '"' + value + '"';
      if (value === null) return "null";
      if (value === undefined) return "undefined";
      if (typeof value === "object") return JSON.stringify(value);
      return String(value);
    }

    function heading(text) {
      var line = document.createElement("div");
      line.className = "out-line";
      line.innerHTML = '<span class="out-label">// ' +
                       escapeHtml(text) + "</span>";
      out.appendChild(line);
    }

    var EXAMPLES = {

      types: function () {
        heading("Data types — the value, and what typeof reports");
        print('"CET138"', "CET138");
        print("42", 42);
        print("3.14", 3.14);
        print("true", true);
        print("[1, 2, 3]", [1, 2, 3]);
        print('{ code: "CET138", credits: 20 }', { code: "CET138", credits: 20 });
        print("undefined", undefined);
        print("null", null);
        heading('typeof null reports "object" — a bug kept since 1995,');
        heading("because fixing it would break existing websites.");
      },

      operators: function () {
        heading("Arithmetic");
        print("10 + 3", 10 + 3);
        print("10 - 3", 10 - 3);
        print("10 * 3", 10 * 3);
        print("10 / 3", 10 / 3);
        print("10 % 3   (remainder)", 10 % 3);
        print("10 ** 3  (exponent)", Math.pow(10, 3));
        heading("Floating point — the same in every language");
        print("0.1 + 0.2", 0.1 + 0.2);
        print("(0.1 + 0.2).toFixed(2)", (0.1 + 0.2).toFixed(2));
        heading("Strings");
        print('"Full" + " " + "Stack"', "Full" + " " + "Stack");
        print("`${1 + 1} topics`", (1 + 1) + " topics");
        heading("Type coercion catches people out");
        print('"5" + 3   (string wins, so it joins)', "5" + 3);
        print('"5" - 3   (minus forces numbers)', "5" - 3);
      },

      equality: function () {
        heading("=== compares value AND type. Always prefer it.");
        print("5 === 5", 5 === 5);
        print('5 === "5"', 5 === "5");
        print("5 !== 3", 5 !== 3);
        heading("== converts first, which produces surprises");
        /* eslint-disable eqeqeq */
        print('5 == "5"', 5 == "5");
        print('"" == 0', "" == 0);
        print("null == undefined", null == undefined);
        /* eslint-enable eqeqeq */
        heading("And with === those last three are all false:");
        print('"" === 0', "" === 0);
        print("null === undefined", null === undefined);
        heading("The eight falsy values are:");
        heading('false, 0, -0, "", null, undefined, NaN, 0n');
        print('Boolean("")', Boolean(""));
        print('Boolean("0")  — a non-empty string is truthy', Boolean("0"));
      },

      conditionals: function () {
        heading("A grade boundary function, run on five marks");

        function calculateGrade(mark) {
          if (mark >= 70) return "Distinction";
          if (mark >= 60) return "Merit";
          if (mark >= 40) return "Pass";
          return "Fail";
        }

        [85, 72, 64, 45, 28].forEach(function (mark) {
          print("calculateGrade(" + mark + ")", calculateGrade(mark));
        });

        heading("A ternary produces a value rather than branching");
        var mark = 45;
        print("mark >= 40 ? 'Passed' : 'Failed'",
              mark >= 40 ? "Passed" : "Failed");

        heading("Nullish coalescing: ?? only falls back on null/undefined");
        print('null ?? "Anonymous"', null !== null ? null : "Anonymous");
        print('0 ?? 99   — 0 is kept, because 0 is not null', 0);
        print('0 || 99   — || falls back on any falsy value', 0 || 99);
      },

      loops: function () {
        var topics = ["HTML", "CSS", "Bootstrap", "JavaScript"];
        heading("for — using the index");
        for (var i = 0; i < topics.length; i++) {
          print("topics[" + i + "]", topics[i]);
        }

        heading("for...of — the values directly");
        var joined = [];
        for (var j = 0; j < topics.length; j++) {
          joined.push(topics[j].toUpperCase());
        }
        print("each one uppercased", joined);

        heading("for...in — the keys of an object");
        var module = { code: "CET138", credits: 20, level: 4 };
        for (var key in module) {
          if (Object.prototype.hasOwnProperty.call(module, key)) {
            print("module." + key, module[key]);
          }
        }

        heading("while — repeat until a condition changes");
        var countdown = 3;
        var sequence = [];
        while (countdown > 0) {
          sequence.push(countdown);
          countdown--;   // omit this and the tab freezes
        }
        print("the countdown", sequence);

        heading("% is how you do 'every nth'");
        var evens = [];
        for (var n = 1; n <= 10; n++) {
          if (n % 2 === 0) evens.push(n);
        }
        print("even numbers from 1 to 10", evens);
      },

      arrays: function () {
        var marks = [72, 65, 48, 81, 55];
        heading("Starting array");
        print("marks", marks);
        print("marks.length", marks.length);
        print("marks[0]   — counting starts at zero", marks[0]);
        print("marks[marks.length - 1]   — the last one",
              marks[marks.length - 1]);

        heading("Methods that return something new");
        print("marks.filter(m => m >= 60)",
              marks.filter(function (m) { return m >= 60; }));
        print("marks.map(m => m + 5)",
              marks.map(function (m) { return m + 5; }));
        print("marks.find(m => m > 70)",
              marks.find(function (m) { return m > 70; }));
        print("marks.some(m => m < 40)",
              marks.some(function (m) { return m < 40; }));
        print("marks.every(m => m >= 40)",
              marks.every(function (m) { return m >= 40; }));
        print("marks.reduce((a, b) => a + b, 0)   — the total",
              marks.reduce(function (a, b) { return a + b; }, 0));

        var total = marks.reduce(function (a, b) { return a + b; }, 0);
        print("average, rounded", Math.round(total / marks.length));

        heading("slice copies; sort and reverse change the original");
        print("[...marks].sort((a, b) => a - b)",
              marks.slice().sort(function (a, b) { return a - b; }));
        print("marks is still unchanged", marks);
        print("marks.join(', ')", marks.join(", "));
      },

      objects: function () {
        var student = {
          name: "A. Student",
          modules: ["CET138", "CET135"],
          credits: { completed: 40, total: 120 },
          isEnrolled: true
        };

        heading("An object with nested values");
        print("student", student);
        print("student.name   — dot notation", student.name);
        print('student["name"]   — bracket notation', student["name"]);
        print("student.modules[0]   — into the array", student.modules[0]);
        print("student.credits.completed   — nested object",
              student.credits.completed);

        heading("Inspecting an object");
        print("Object.keys(student)", Object.keys(student));
        print("Object.values(student.credits)",
              Object.values(student.credits));
        print('"name" in student', "name" in student);
        print("student.email   — absent, so undefined", student.email);
        print("student.email?.length   — optional chaining, no error",
              student.email ? student.email.length : undefined);

        heading("Changing and adding properties");
        student.credits.completed = 60;
        student.year = 2;
        print("after two changes", student);

        heading("Objects convert to JSON for sending to a backend");
        print("JSON.stringify(student.credits)",
              JSON.stringify(student.credits));
      },

      clear: function () {
        out.innerHTML = "";
      }
    };

    document.querySelectorAll("[data-run]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var name = btn.getAttribute("data-run");
        if (name !== "clear") out.innerHTML = "";
        if (EXAMPLES[name]) EXAMPLES[name]();
      });
    });
  }


  /* ========================================================================
     S5.2 — COUNTER
     ------------------------------------------------------------------------
     The smallest complete example of the state / render / event pattern that
     every interactive application uses.
     ===================================================================== */

  function initCounter() {
    var display = byId("counterValue");
    if (!display) return;

    var clicksEl = byId("counterClicks");
    var stepEl = byId("counterStepLabel");

    // STATE — the single source of truth. The page shows this; the value is
    // never read back out of the page to work out the next one.
    var count = 0;
    var clicks = 0;

    var bumpTimer = null;

    // RENDER — one function whose only job is to make the display match the
    // state. Called after every change, and once at the start.
    function render(step) {
      display.textContent = count;
      clicksEl.textContent = clicks;
      if (step !== undefined) stepEl.textContent = step;

      // classList.toggle adds the class when the condition is true and
      // removes it when false, which replaces an if/else.
      display.classList.toggle("is-negative", count < 0);

      // A short-lived class triggers the CSS scale animation. It has to be
      // removed again so it can fire on the next click.
      display.classList.add("bump");
      clearTimeout(bumpTimer);
      bumpTimer = setTimeout(function () {
        display.classList.remove("bump");
      }, 150);
    }

    // UPDATE — change the state, then render.
    function change(amount) {
      count += amount;
      clicks++;
      render(Math.abs(amount));
    }

    byId("counterUp").addEventListener("click", function () { change(1); });
    byId("counterDown").addEventListener("click", function () { change(-1); });
    byId("counterFive").addEventListener("click", function () { change(5); });

    byId("counterReset").addEventListener("click", function () {
      count = 0;
      clicks = 0;
      render(1);
    });

    render(1);
  }


  /* ========================================================================
     S5.3 — CALCULATOR
     ------------------------------------------------------------------------
     More state than the counter, and real decisions about what each key
     should do depending on what was pressed before it.

     One listener on the keypad handles all nineteen keys, using event
     delegation: events bubble up from the element they occurred on, so a
     parent can handle all of its children's clicks.
     ===================================================================== */

  function initCalculator() {
    var display = byId("calcDisplay");
    if (!display) return;

    var history = byId("calcHistory");
    var keys = document.querySelector(".calc__keys");

    // STATE
    var current = "0";          // what the display shows
    var previous = null;        // the number entered before the operator
    var operator = null;        // the pending operation
    var justEvaluated = false;  // was "=" the last key pressed?

    var OPERATOR_SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

    function render() {
      // Keep very long results readable
      display.textContent = current.length > 14 && !isNaN(Number(current))
        ? Number(current).toPrecision(10)
        : current;

      if (previous !== null && operator !== null) {
        history.textContent = previous + " " + OPERATOR_SYMBOLS[operator];
      } else if (!justEvaluated) {
        history.textContent = "";
      }
    }

    /**
     * Do the arithmetic.
     * @returns {number|string} the answer, or an error message
     */
    function compute(a, b, op) {
      switch (op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/":
          // Guard BEFORE dividing. In JavaScript 7 / 0 does not throw — it
          // returns Infinity, which would then spread silently through every
          // later calculation.
          if (b === 0) return "Cannot divide by zero";
          return a / b;
        default: return b;
      }
    }

    function pressNumber(digit) {
      if (justEvaluated) {
        current = digit;          // start fresh after "="
        justEvaluated = false;
        history.textContent = "";
      } else if (current === "0") {
        current = digit;          // replace the leading zero
      } else if (current.length < 14) {
        current = current + digit;
      }
      render();
    }

    function pressDecimal() {
      if (justEvaluated) {
        current = "0.";
        justEvaluated = false;
      } else if (current.indexOf(".") === -1) {
        // indexOf returns -1 when absent, so this adds a point only if
        // there is not one already.
        current = current + ".";
      }
      render();
    }

    function pressEquals() {
      if (operator === null || previous === null) return;

      var b = parseFloat(current);
      var result = compute(previous, b, operator);
      var shown = history.textContent + " " + current + " =";

      if (typeof result === "string") {
        current = result;             // the error message
      } else {
        // Rounding clears floating-point artefacts such as
        // 0.1 + 0.2 displaying as 0.30000000000000004.
        current = String(Math.round(result * 1e10) / 1e10);
      }

      previous = null;
      operator = null;
      justEvaluated = true;
      render();
      history.textContent = shown;
    }

    function pressOperator(op) {
      // If the display holds an error, only AC should clear it
      if (isNaN(Number(current))) return;

      // Chaining: 2 + 3 + should show 5 before the second +
      if (operator !== null && previous !== null && !justEvaluated) {
        pressEquals();
      }

      // parseFloat turns the display string into a number. Without it,
      // "2" + "3" would concatenate to "23" rather than adding to 5.
      previous = parseFloat(current);
      operator = op;
      justEvaluated = false;
      current = "0";
      history.textContent = previous + " " + OPERATOR_SYMBOLS[op];
      display.textContent = "0";
    }

    var ACTIONS = {
      clear: function () {
        current = "0";
        previous = null;
        operator = null;
        justEvaluated = false;
        history.textContent = "";
        render();
      },
      sign: function () {
        if (isNaN(Number(current))) return;
        current = current.charAt(0) === "-"
          ? current.slice(1)
          : "-" + current;
        render();
      },
      percent: function () {
        if (isNaN(Number(current))) return;
        current = String(parseFloat(current) / 100);
        render();
      },
      decimal: pressDecimal,
      equals: pressEquals
    };

    // ONE listener for the whole keypad (event delegation)
    keys.addEventListener("click", function (event) {
      // closest() finds the button even if the click landed on something
      // inside it; it returns null when the click missed every button.
      var btn = event.target.closest("button");
      if (!btn) return;

      if (btn.hasAttribute("data-num")) {
        pressNumber(btn.getAttribute("data-num"));
      } else if (btn.hasAttribute("data-op")) {
        pressOperator(btn.getAttribute("data-op"));
      } else if (btn.hasAttribute("data-action")) {
        var action = ACTIONS[btn.getAttribute("data-action")];
        if (action) action();
      }
    });

    render();
  }


  /* ========================================================================
     S5.4 — TO-DO LIST
     ------------------------------------------------------------------------
     An array of objects, with every feature built from an array method. The
     whole list is redrawn from the array after each change, which is simpler
     and less error-prone than patching individual rows.
     ===================================================================== */

  function initTodo() {
    var list = byId("todoList");
    if (!list) return;

    var form = byId("todoForm");
    var input = byId("todoInput");
    var errorEl = byId("todoError");
    var countEl = byId("todoCount");
    var remainingEl = byId("todoRemaining");
    var clearDoneBtn = byId("todoClearDone");
    var filterButtons = document.querySelectorAll("[data-filter]");

    // STATE: an array of task objects, plus the current filter.
    var tasks = [
      { id: 1, text: "Read the CET138 assignment brief", done: true },
      { id: 2, text: "Write the five portfolio sections", done: false },
      { id: 3, text: "Test every demo in the browser", done: false }
    ];
    var nextId = 4;
    var filter = "all";

    /** Build one list item for a task. */
    function buildRow(task) {
      var li = document.createElement("li");
      li.className = "todo-item" + (task.done ? " is-done" : "");
      li.setAttribute("data-id", task.id);

      var checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.done;
      checkbox.id = "task-" + task.id;
      checkbox.setAttribute("data-toggle-id", task.id);

      var label = document.createElement("label");
      label.className = "todo-text";
      label.setAttribute("for", "task-" + task.id);
      // textContent, not innerHTML: the text came from a user, so markup in
      // it must be displayed rather than parsed.
      label.textContent = task.text;

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "todo-remove";
      remove.setAttribute("data-remove-id", task.id);
      remove.setAttribute("aria-label", "Delete task: " + task.text);
      remove.innerHTML = "&times;";

      li.appendChild(checkbox);
      li.appendChild(label);
      li.appendChild(remove);
      return li;
    }

    /** Redraw the whole list and the statistics from the array. */
    function render() {
      // filter() returns a new array; the original is untouched.
      var visible = tasks.filter(function (task) {
        if (filter === "active") return !task.done;
        if (filter === "done") return task.done;
        return true;
      });

      list.innerHTML = "";

      if (visible.length === 0) {
        var empty = document.createElement("li");
        empty.className = "todo-empty";
        empty.textContent = tasks.length === 0
          ? "No tasks yet. Add one above."
          : "Nothing matches this filter.";
        list.appendChild(empty);
      } else {
        visible.forEach(function (task) {
          list.appendChild(buildRow(task));
        });
      }

      // Statistics are recalculated from the array every time, so they can
      // never drift out of step with what is displayed.
      var remaining = tasks.filter(function (t) { return !t.done; }).length;
      countEl.textContent = tasks.length +
        (tasks.length === 1 ? " task" : " tasks");
      remainingEl.textContent = remaining + " remaining";

      filterButtons.forEach(function (btn) {
        btn.classList.toggle("demo-btn--primary",
          btn.getAttribute("data-filter") === filter);
      });
    }

    // ---- Adding a task, with validation ----
    form.addEventListener("submit", function (event) {
      // Without preventDefault the form would submit and reload the page,
      // wiping everything.
      event.preventDefault();

      var text = input.value.trim();

      if (text === "") {
        errorEl.textContent = "Please type something first.";
        input.focus();
        return;
      }

      // some() returns true as soon as one item matches, so it stops early.
      var duplicate = tasks.some(function (t) {
        return t.text.toLowerCase() === text.toLowerCase();
      });

      if (duplicate) {
        errorEl.textContent = "That task is already on the list.";
        return;
      }

      errorEl.textContent = "";
      tasks.push({ id: nextId++, text: text, done: false });
      input.value = "";
      input.focus();
      render();
    });

    // Clear the error as soon as the user starts fixing it
    input.addEventListener("input", function () {
      if (errorEl.textContent) errorEl.textContent = "";
    });

    // ---- Ticking off and deleting, by delegation ----
    // One listener handles every row, including rows created later.
    list.addEventListener("click", function (event) {
      var removeBtn = event.target.closest("[data-remove-id]");
      if (removeBtn) {
        var removeId = Number(removeBtn.getAttribute("data-remove-id"));
        // filter() keeps everything except the matching task.
        tasks = tasks.filter(function (t) { return t.id !== removeId; });
        render();
      }
    });

    list.addEventListener("change", function (event) {
      var box = event.target.closest("[data-toggle-id]");
      if (box) {
        var toggleId = Number(box.getAttribute("data-toggle-id"));
        var task = tasks.find(function (t) { return t.id === toggleId; });
        if (task) {
          task.done = box.checked;
          render();
        }
      }
    });

    // ---- Filters ----
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filter = btn.getAttribute("data-filter");
        render();
      });
    });

    clearDoneBtn.addEventListener("click", function () {
      tasks = tasks.filter(function (t) { return !t.done; });
      render();
    });

    render();
  }


  /* ========================================================================
     S5.5 — DOM MANIPULATION SANDBOX
     ------------------------------------------------------------------------
     Each button performs one DOM operation, so the effect of each method can
     be seen in isolation.
     ===================================================================== */

  function initDomSandbox() {
    var stage = byId("domStage");
    if (!stage) return;

    var message = byId("domMessage");
    var labels = ["HTML", "CSS", "Bootstrap", "JavaScript", "Node.js",
                  "MySQL", "Express", "MongoDB", "HTTP", "JSON", "DOM", "API"];
    var added = 0;

    byId("domAdd").addEventListener("click", function () {
      // createElement makes an element that is not yet in the page.
      var chip = document.createElement("div");
      chip.className = "dom-chip";
      chip.textContent = labels[added % labels.length];
      chip.setAttribute("role", "button");
      chip.setAttribute("tabindex", "0");
      chip.setAttribute("aria-label", "Remove " + chip.textContent);
      added++;

      // appendChild is what actually puts it into the document.
      stage.appendChild(chip);
      message.textContent = "Created a <div> and appended it. The stage now " +
                            "holds " + stage.children.length + " elements.";
    });

    byId("domHighlight").addEventListener("click", function () {
      var chips = stage.querySelectorAll(".dom-chip");
      if (chips.length === 0) {
        message.textContent = "Add some chips first.";
        return;
      }
      chips.forEach(function (chip) {
        chip.classList.toggle("highlight");
      });
      message.textContent = "Called classList.toggle('highlight') on all " +
                            chips.length + " chips — the CSS does the colour.";
    });

    byId("domCount").addEventListener("click", function () {
      var chips = stage.querySelectorAll(".dom-chip");
      var highlighted = stage.querySelectorAll(".dom-chip.highlight");
      message.textContent = "querySelectorAll('.dom-chip').length is " +
        chips.length + ", of which " + highlighted.length + " are highlighted.";
    });

    byId("domReverse").addEventListener("click", function () {
      var chips = Array.prototype.slice.call(stage.children);
      if (chips.length < 2) {
        message.textContent = "Add at least two chips to reorder them.";
        return;
      }
      // Appending an element that is already in the document MOVES it rather
      // than copying it, so appending them in reverse order reverses the list.
      chips.reverse().forEach(function (chip) {
        stage.appendChild(chip);
      });
      message.textContent = "Re-appended each child in reverse order. " +
                            "Appending an existing element moves it.";
    });

    byId("domClear").addEventListener("click", function () {
      stage.innerHTML = "";   // the quickest way to empty a container
      added = 0;
      message.textContent = "Set innerHTML to an empty string, removing " +
                            "every child at once.";
    });

    // Delegation again: one listener covers chips created at any time.
    stage.addEventListener("click", function (event) {
      var chip = event.target.closest(".dom-chip");
      if (chip) {
        var name = chip.textContent;
        chip.remove();
        message.textContent = 'Called .remove() on the "' + name + '" chip. ' +
                              stage.children.length + " left.";
      }
    });

    // Keyboard equivalent, since the chips are focusable
    stage.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      var chip = event.target.closest(".dom-chip");
      if (chip) {
        event.preventDefault();
        chip.remove();
        message.textContent = "Removed with the keyboard. " +
                              stage.children.length + " left.";
      }
    });
  }


  /* ========================================================================
     S5.6 — CUSTOM FORM VALIDATION
     ------------------------------------------------------------------------
     Validation written by hand, for rules the browser's built-in checks
     cannot express and messages that need to be more helpful than
     "please fill in this field".

     Each rule returns an error message, or an empty string when the value is
     acceptable. Keeping the rules together means a new field is one new
     entry rather than changes in several places.
     ===================================================================== */

  function initValidation() {
    var form = byId("validateForm");
    if (!form) return;

    var result = byId("vResult");

    var RULES = {
      vName: function (value) {
        if (value.trim() === "") return "Please enter your name.";
        if (value.trim().length < 2) return "That looks too short.";
        return "";
      },

      vEmail: function (value) {
        if (value.trim() === "") return "Please enter your email.";
        // A regular expression describes a text pattern:
        //   [^\s@]+  one or more characters that are not a space or an @
        //   @        a literal @
        //   \.       a literal dot (escaped, since a bare dot means
        //            "any character")
        //   ^ and $  anchor it to the whole string
        var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!pattern.test(value.trim())) {
          return "That does not look like an email address.";
        }
        return "";
      },

      vCode: function (value) {
        if (value.trim() === "") return "";   // this field is optional
        if (!/^[A-Z]{3}[0-9]{3}$/.test(value.trim())) {
          return "Use three capitals then three digits, for example CET138.";
        }
        return "";
      },

      vPassword: function (value) {
        if (value === "") return "Please choose a password.";
        if (value.length < 8) return "Use at least 8 characters.";
        if (!/[A-Z]/.test(value)) return "Add a capital letter.";
        if (!/[0-9]/.test(value)) return "Add a number.";
        return "";
      },

      vConfirm: function (value) {
        var pw = byId("vPassword").value;
        if (value === "") return "Please confirm your password.";
        if (value !== pw) return "The passwords do not match.";
        return "";
      }
    };

    var FIELD_IDS = Object.keys(RULES);

    /**
     * Check one field and show or clear its message.
     * @returns {boolean} true when the field is acceptable
     */
    function validateField(id) {
      var input = byId(id);
      var errorEl = byId(id + "Error");
      var message = RULES[id](input.value);

      errorEl.textContent = message;
      input.classList.toggle("invalid", message !== "");
      input.classList.toggle("valid",
        message === "" && input.value.trim() !== "");

      // aria-invalid tells a screen reader the field is in an error state,
      // which the red border alone does not communicate.
      input.setAttribute("aria-invalid", message !== "" ? "true" : "false");

      return message === "";
    }

    FIELD_IDS.forEach(function (id) {
      var input = byId(id);
      if (!input) return;

      // blur fires when the field loses focus — check once the user has
      // finished with it, rather than complaining mid-typing.
      input.addEventListener("blur", function () { validateField(id); });

      // input fires on every keystroke — but only re-check a field that is
      // already showing an error, so the message clears as soon as it is
      // fixed without nagging on first entry.
      input.addEventListener("input", function () {
        if (input.classList.contains("invalid")) validateField(id);

        // Re-check the confirmation whenever the password changes, or it
        // would keep showing a stale "do not match" message.
        if (id === "vPassword") {
          var confirm = byId("vConfirm");
          if (confirm.value !== "") validateField("vConfirm");
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();   // there is no backend to submit to

      // Check every field. map() is used rather than every() because every()
      // stops at the first failure, and all the messages should appear.
      var results = FIELD_IDS.map(validateField);
      var allValid = results.every(function (ok) { return ok; });

      result.classList.add("show");

      if (allValid) {
        // Build the object a real submission would send. JSON.stringify with
        // its third argument indents the output for readability.
        var payload = {
          name: byId("vName").value.trim(),
          email: byId("vEmail").value.trim(),
          moduleCode: byId("vCode").value.trim() || null,
          password: "••••••••"   // never logged or displayed in reality
        };

        result.className = "form-result ok show";
        result.innerHTML =
          "<strong>All checks passed.</strong> A real application would now " +
          "send this to the backend with fetch(), which would validate it " +
          "again before writing to the database:" +
          '<pre style="margin:0.6rem 0 0;font-size:0.78rem;overflow-x:auto;">' +
          escapeHtml("POST /api/register\n" +
                     "Content-Type: application/json\n\n" +
                     JSON.stringify(payload, null, 2)) +
          "</pre>";
      } else {
        var failed = results.filter(function (ok) { return !ok; }).length;
        result.className = "form-result bad show";
        result.innerHTML = "<strong>" + failed + " field" +
          (failed === 1 ? "" : "s") + " still " +
          (failed === 1 ? "needs" : "need") + " attention.</strong> " +
          "Nothing was sent. The messages above each field explain what to fix.";

        // Move focus to the first problem so a keyboard user is taken
        // straight to it.
        for (var i = 0; i < FIELD_IDS.length; i++) {
          if (!results[i]) {
            byId(FIELD_IDS[i]).focus();
            break;
          }
        }
      }
    });

    byId("vReset").addEventListener("click", function () {
      FIELD_IDS.forEach(function (id) {
        byId(id + "Error").textContent = "";
        byId(id).classList.remove("invalid", "valid");
        byId(id).removeAttribute("aria-invalid");
      });
      result.className = "form-result";
      result.innerHTML = "";
    });
  }


  /* ========================================================================
     START UP
     ------------------------------------------------------------------------
     One listener runs every initialiser. Each returns immediately if its own
     elements are not present on the current page.
     ===================================================================== */

  document.addEventListener("DOMContentLoaded", function () {
    // Section 1
    initArchitecture();
    initTrace();
    // Section 2
    initPlayground();
    // Section 3
    initBoxModel();
    initFlexbox();
    initGrid();
    // Section 4
    initBreakpoint();
    // Section 5
    initJsConsole();
    initCounter();
    initCalculator();
    initTodo();
    initDomSandbox();
    initValidation();
  });
})();
