// Router for the home page. "#name" opens a page and "#name/part" opens a tab or lesson in it.
// Each page's code loads the first time it opens.
import { $, $$, reveal } from "./lib/dom.js";
import { markCurrent } from "./site.js";

const PAGES = {
  home: { title: "EducationHub | Grade 11–12 Civil Engineering", load: () => import("./views/home.js?v=4") },
  about: { title: "About" },
  notes: { title: "Study Notes", load: () => import("./views/notes.js") },
  loksewa: { title: "7th Level Loksewa", load: () => import("./views/loksewa.js?v=4") },
  "grade-11-12": { title: "Grade 11–12", load: () => import("./views/grade.js?v=4") },
  practice: { title: "Practice MCQs", load: () => import("./views/practice.js") },
  account: { title: "Account", load: () => import("./views/account.js") }
};

// Addresses from earlier versions of the site, so saved links keep working.
const MOVED = { articles: "loksewa", "civil-library": "loksewa/books", "school-library": "grade-11-12", curriculum: "grade-11-12/curriculum", solutions: "practice/solutions", "pradesh-loksewa": "loksewa/provincial", grade11: "grade-11-12", grade12: "grade-11-12" };

const views = new Map($$("[data-view]").map(node => [node.dataset.view, node]));
const loaded = new Map();
let current = "home";

function parse(hash) {
  const [name, ...rest] = decodeURIComponent(hash.slice(1)).split("/");
  return { name: name || "home", detail: rest.join("/") };
}

function followMove() {
  const { name, detail } = parse(location.hash);
  if (Object.hasOwn(MOVED, name)) history.replaceState(null, "", "#" + MOVED[name] + (detail ? "/" + detail : ""));
}

// Loads a page once, then lets it react to being opened again.
async function open(name, detail) {
  const { load } = PAGES[name];
  if (!load) return;
  if (!loaded.has(name)) loaded.set(name, load().then(async module => { await module.init?.(views.get(name)); return module; }));
  try {
    const module = await loaded.get(name);
    if (name !== current) return; // The visitor has already moved on.
    await module.show?.(detail);
    reveal(views.get(name));
  } catch (error) {
    loaded.delete(name);
    console.error(error);
  }
}

async function route({ initial = false } = {}) {
  followMove();
  const { name, detail } = parse(location.hash);
  if (!views.has(name)) {
    if (!initial) return; // An ordinary in-page anchor, such as the skip link.
    return show("home", "", initial);
  }
  // A running test decides for itself whether it may be left.
  const module = await loaded.get(current);
  if (module?.canLeave && !(await module.canLeave(name))) {
    history.replaceState(null, "", "#" + current);
    return;
  }
  await show(name, detail, initial);
}

async function show(name, detail, initial) {
  const swap = () => {
    for (const [key, view] of views) view.hidden = key !== name;
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const changed = name !== current;
  current = name;
  document.title = name === "home" ? PAGES.home.title : PAGES[name].title + " | EducationHub";
  markCurrent("/#" + name);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!initial && changed && document.startViewTransition && !calm) {
    await document.startViewTransition(swap).updateCallbackDone;
  } else swap();
  if (!initial) $("#main").focus({ preventScroll: true });
  reveal(views.get(name));
  await open(name, detail);
}

window.addEventListener("hashchange", () => route());
route({ initial: true });
