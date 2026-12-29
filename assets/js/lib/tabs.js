// Accessible tabs: arrow keys, Home and End move between tabs.
import { $$ } from "./dom.js";

export function setupTabs(list, onSelect) {
  const tabs = $$('[role="tab"]', list);
  const select = (tab, focus) => {
    for (const other of tabs) {
      const active = other === tab;
      other.setAttribute("aria-selected", String(active));
      other.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(other.getAttribute("aria-controls"));
      if (panel) panel.hidden = !active;
    }
    if (focus) tab.focus();
    onSelect?.(tab);
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", event => {
      const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(tabs[next], true);
    });
  });
  return select;
}

// Tabs that keep their place in the address, such as "#practice/solutions".
// `panels` maps each tab name to a function that fills it. Returns open(name).
export function setupPageTabs(page, list, panels) {
  const tabs = $$('[role="tab"]', list);
  let opening = false;
  const select = setupTabs(list, tab => {
    const name = tab.dataset.tab;
    if (!opening) history.replaceState(null, "", tab === tabs[0] ? `#${page}` : `#${page}/${name}`);
    return panels[name]?.();
  });
  return name => {
    opening = true;
    select(tabs.find(tab => tab.dataset.tab === name) || tabs[0]);
    opening = false;
  };
}
