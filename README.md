# OpenVidya Grok — student investigations (E1–E3)

A clean-room student site for Class 8–12 electricity. Built from the project
charter and lesson specifications, not by copying the existing Astro or
`openvidya-site` trees.

**Written lesson is primary. This site is the investigation notebook:** you
commit before you look, record what happened, judge competing accounts, then
earn a model. Equations arrive last, as compression.

## Run locally (no build, no npm)

```
cd openvidya-grok
python -m http.server 8000
```

Open **http://localhost:8000**

`file://` also works (no module imports, no network).

## Check figures and wording

```
node check.js
```

Every check must pass before the site is shown to students. Geometry is
recomputed from the same trigonometry the drawings use. Student-facing strings
are scanned for words the lessons have not earned (particle names in E1, “Wrong!”,
`Q = Ne`).

## Storage

`sessionStorage` — survives refresh (so a locked prediction cannot be escaped)
and dies when the tab closes (shared lab machines stay clean). Students can
download a JSON record from **My models** or an investigation ledger and open it
later. Working state is not written to `localStorage`.

## What is here

| Path | Role |
|------|------|
| `index.html` | Student home — trail, not a graph |
| `learn/e1.html` … `e4.html` | Investigations |
| `models.html` | Models you earned |
| `css/site.css` | Shared visual language |
| `js/core.js` | Commit, rail, storage |
| `js/figures.js` | SVG scenes (checkable) |
| `js/e1.js` … `e4.js` | Screen machines |
| `check.js` | Independent verification of drawings + wording |
