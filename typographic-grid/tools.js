// Tools for looking at the grid, not for a page in production (with tools.css): leave it out, and a page loses only them.

// the reader's text-size checkboxes exclude each other: ticking Steps unticks Fluid and the other way round
// (CSS reads a checkbox's state, but can't change it)
function excludeEachOther(toggles) {
  for (const toggle of toggles) {
    toggle.addEventListener("change", () => {
      if (!toggle.checked) return;
      for (const other of toggles) if (other !== toggle) other.checked = false;
    });
  }
}
excludeEachOther([...document.querySelectorAll(".steps-toggle input, .fluid-toggle input")]);

// In the browser console: how far the baselines of the text are from the grid lines of their type area, in px
// (paragraphs and table cells), to check a font against the grid (README, Fonts). Run it at 16, 20 and 24px
// (the Steps checkbox) in Chromium and in Firefox; lines more than 1px off are listed with their text.
function measureBaselines() {
  const rows = [];
  for (const area of document.querySelectorAll(".type-area")) {
    const line = parseFloat(getComputedStyle(area).lineHeight);
    const top = area.getBoundingClientRect().top;
    const offGrid = (element) => {
      // a box of no size on the baseline: its top is the baseline
      const mark = document.createElement("span");
      mark.style.cssText = "display: inline-block; width: 0; height: 0; vertical-align: baseline";
      element.prepend(mark);
      const fromTop = mark.getBoundingClientRect().top - top;
      mark.remove();
      const offset = ((fromTop % line) + line) % line;
      return offset > line / 2 ? offset - line : offset;
    };
    const kinds = { paragraph: ":scope > .paragraph", "table cell": ":scope > .table :is(td, th)" };
    for (const [kind, selector] of Object.entries(kinds)) {
      const offsets = [...area.querySelectorAll(selector)].map((element) => ({ element, offset: offGrid(element) }));
      if (offsets.length === 0) continue;
      const magnitudes = offsets.map(({ offset }) => Math.abs(offset));
      rows.push({
        kind,
        count: offsets.length,
        "mean px": +(offsets.reduce((sum, { offset }) => sum + offset, 0) / offsets.length).toFixed(3),
        "max px": +Math.max(...magnitudes).toFixed(3),
        "over 1px": offsets.filter(({ offset }) => Math.abs(offset) > 1).map(({ element }) => element.textContent.trim().slice(0, 30)),
      });
    }
  }
  console.table(rows);
  return rows;
}
