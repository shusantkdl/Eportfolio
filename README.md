# Shusant Kandel — Full Stack Developer Portfolio

A portfolio site covering five areas of web development, each with working,
interactive examples that run in the browser:

1. What is Full Stack Development?
2. HTML
3. CSS
4. Bootstrap Framework
5. JavaScript

Built with HTML5, CSS3, Bootstrap 5 and vanilla JavaScript. No framework
beyond Bootstrap, no bundler, no build step.

---

## Running it

No installation, build step, server or package manager is required.

1. Unzip the folder anywhere on your computer.
2. Open the folder.
3. Double-click **`index.html`**.

It opens in your default browser and works immediately.

> **Connect to the internet the first time you open it.** Bootstrap 5 and the
> two web fonts load from a CDN. Offline, every page still opens and every
> JavaScript demo still works, because those are local files — but the layout
> will look plain, because the Bootstrap stylesheet will be missing.

If you have the *Live Server* extension for VS Code, right-click `index.html`
and choose **Open with Live Server** to serve it over `http://` rather than
`file://`. This is optional.

---

## Before publishing

`index.html` contains three placeholder contact links in the final section.
Search for `REPLACE-WITH` and fill in the email address, GitHub URL and
LinkedIn URL, or delete any line that does not apply.

---

## The fourteen demos

| Section | Demo | What it shows |
|---|---|---|
| 1 | Architecture diagram | Selecting a tier updates a live description panel |
| 1 | Request / response trace | One request stepping through all three tiers |
| 2 | Live HTML editor | Typed markup rendered instantly in a sandboxed iframe |
| 2 | Accessible data table | `caption`, `scope` and `colspan` done properly |
| 2 | Native validation form | Browser validation driven entirely by HTML attributes |
| 3 | Box model visualiser | Sliders for margin, border and padding |
| 3 | Flexbox playground | Four controls rebuilding a flex container |
| 3 | CSS Grid page layout | A full layout from one grid declaration |
| 4 | Breakpoint readout | Live viewport width and the active breakpoint |
| 4 | Modal, accordion, alerts | Bootstrap components driven by `data-bs-*` attributes |
| 4 | Bootstrap form validation | `needs-validation` with the constraint validation API |
| 5 | Interactive counter | State held in a variable, one render function |
| 5 | Calculator | A small state machine with guard conditions |
| 5 | To-do list | Array methods driving filters and live counts |

---

## Testing checklist

### Every page
- [ ] The navigation bar links to all six pages, and the current page is
      highlighted.
- [ ] The moon / sun button switches between light and dark themes, and the
      choice survives a page reload.
- [ ] The **Copy** button on any code block copies that code to the clipboard.
- [ ] The coloured bar at the top fills as you scroll.
- [ ] The circular **↑** button appears after scrolling and returns you to the
      top.

### Section 1 — Full Stack Development
- [ ] Clicking **Frontend**, **Backend** or **Database** changes the
      description panel underneath.
- [ ] **Run the request** prints its steps one at a time.
- [ ] **Run with a validation failure** stops at a `400 Bad Request` and shows
      that the database was never contacted.

### Section 2 — HTML
- [ ] Typing in the left-hand editor updates the preview on the right.
- [ ] Submitting the form while empty shows the browser's own validation
      messages.
- [ ] Entering `web204` in the project code field is rejected; `WEB204` is
      accepted.
- [ ] Clicking any form label moves the cursor into its field.

### Section 3 — CSS
- [ ] The three sliders change the box, and the generated CSS updates with the
      total size calculation.
- [ ] The four Flexbox dropdowns rearrange the numbered boxes.
- [ ] The **4 / 3 / 2 columns** buttons rebuild the grid layout.

### Section 4 — Bootstrap
- [ ] The breakpoint readout shows your window width and highlights the active
      breakpoint. Resize the window and it changes.
- [ ] **Open the modal** opens a dialog; `Esc` closes it.
- [ ] Opening an accordion panel closes the one that was open.
- [ ] Submitting the Bootstrap form while empty shows red inline messages;
      filling it in correctly shows green ones.

### Section 5 — JavaScript
- [ ] The counter increases, decreases, turns red below zero, and resets.
- [ ] The calculator works. Check `7 ÷ 0 =` reports "Cannot divide by zero",
      and that pressing `.` twice only adds one decimal point.
- [ ] The to-do list adds, ticks off, filters and deletes tasks, and rejects
      empty and duplicate entries.

### Responsiveness
- [ ] Open developer tools (`F12`) and switch on the device toolbar
      (`Ctrl + Shift + M`, or `Cmd + Shift + M` on macOS).
- [ ] Below **992px** the navigation collapses into a hamburger menu and the
      HTML editor stacks vertically.
- [ ] Below **768px** the architecture diagram becomes a vertical stack with
      its arrows rotated.
- [ ] Below **576px** the demo buttons stretch to full width.

### Accessibility
- [ ] Press `Tab` from the top of any page: the first thing focused is a
      **Skip to main content** link.
- [ ] Keep pressing `Tab` — every control shows a visible focus outline and
      every interactive element can be reached.

---

## Project structure

```
portfolio/
│
├── index.html            Home page: introduction, skills and contents
├── full-stack.html       Section 1 — What is Full Stack Development?
├── html.html             Section 2 — HTML
├── css.html              Section 3 — CSS
├── bootstrap.html        Section 4 — Bootstrap Framework
├── javascript.html       Section 5 — JavaScript
│
├── css/
│   └── style.css         All custom styling: design tokens, both themes,
│                         layout, components, demo styling, responsive
│                         breakpoints and print styles
│
├── js/
│   ├── script.js         Site-wide behaviour: theme switching, active nav
│   │                     link, copy buttons, syntax highlighting, scroll
│   │                     reveal, progress bar
│   └── demos.js          The code behind the interactive demos. Each
│                         initialiser returns immediately when its elements
│                         are not on the current page, so the same file is
│                         safe to load everywhere
│
├── assets/
│   ├── stack-diagram.svg The three-tier diagram
│   └── divider.svg       A decorative divider used by a code example
│
└── README.md             This file
```

---

## Technologies used

| Technology | Version | How it is used |
|---|---|---|
| HTML5 | — | Semantic structure of all six pages |
| CSS3 | — | Custom properties, Flexbox, Grid, transitions, media queries |
| Bootstrap | 5.3.3 (CDN) | Grid, navbar, modal, accordion, forms, utilities |
| JavaScript | ES6+ | All interactivity; no framework, no build step |
| Google Fonts | CDN | Inter for text, JetBrains Mono for code |

---

## Design decisions

**A website rather than a document.** The site demonstrates the skills it
describes: its markup is the HTML section, its stylesheet is the CSS section,
its layout is the Bootstrap section and its interactivity is the JavaScript
section.

**One page per topic.** Each topic gets its own page and its own place in the
navigation, so it is obvious where the evidence for a given skill is.

**Bootstrap used, but restyled.** Using Bootstrap's defaults everywhere would
have made the site look like the standard template, so Bootstrap supplies the
grid, navbar and components while `css/style.css` restyles them. Section 4
includes deliberately unstyled Bootstrap components so the framework's own
defaults are still visible.

**No backend.** The portfolio is frontend-only. The to-do list forgetting its
items on reload is left in place on purpose and explained in both Section 1
and Section 5: it is a working demonstration of what a database is for.

**Two or three demos per section.** Each one is chosen because it shows
something the others do not, and each closes with a short note saying what it
demonstrates, so the connection between the example and the skill is explicit.

---

## Browser support

Tested in Chromium-based browsers (Chrome, Edge). Uses standard, widely
supported features: CSS custom properties, Flexbox, Grid, `clamp()`,
`color-mix()`, `IntersectionObserver` and ES6 JavaScript.
