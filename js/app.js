/**
 * Product Weighing Management App - state and application shell.
 *
 *   config.js, services/   Telegram and Firebase settings and clients
 *   domain/                Format, Catalog, Report (weights and the final list)
 *   views/                 View (abstract) -> WeighView, FinalView, SettingsView, PinView
 *   app.js                 saved state, cloud sync glue and WeighingApp (tabs and start-up)
 */
const $ = selector => document.querySelector(selector);
const KEY = "zygisi-v1";
const SETTINGS_PIN = "1234"; // Demo PIN only; do not use for real/private data.

const DEFAULT_DARK = [
  "Product D1 — 120,5 γρ.", "Product D2 — 85,2 γρ.", "Product D3 — 60 γρ.",
  "Product D4 — 140,8 γρ.", "Product D5 — 33,4 γρ.", "SHOT Demo One = 20,5",
  "SHOT Demo Two = 31,3", "Special A — 95 γρ.", "Special B — 110,4 γρ."
].join("\n");

const DEFAULT_BLOND = [
  "Product B1 — 300 γρ.", "Product B2 — 212,7 γρ.",
  "Product B3 — 150,5 γρ.", "Product B4 — 74,8 γρ."
].join("\n");

const repository = new LocalStorageRepository();
const store = new WeighingStore(repository, DEFAULT_STATE);
const S = store.state;

let tab = "w", armed = false, unlocked = false;
let pt=null,synced=false;
function vid() {
  let v="";
  try {
    v=localStorage.getItem("zygisi-vid")||"";
    if (!v) {
      v="v"+Math.random().toString(36).slice(2,10)+Date.now().toString(36);
      localStorage.setItem("zygisi-vid",v);
    }
  } catch (e) {
    v="anon";
  }
  return v;
}
const sync = new FirebaseSync(DB_URL, vid());
// cloud storage (disabled when DB_URL is empty)
const telegram = new TelegramClient({
  proxyUrl: TG_PROXY, token: TG_TOKEN, chatId: TG_CHAT, prefix: "🧪 Demo\n"
});
async function push() {
  await sync.push({
    blondTxt:S.blondTxt,darkTxt:S.darkTxt,small:S.small||"",special:S.special||""
  });
}
/** Loads the shared lists; resolves to true when they changed. */
async function pull() {
  const lists=()=>JSON.stringify([S.blondTxt,S.darkTxt,S.small,S.special]),before=lists();
  const result=await sync.pull();
  if (!result)return false;
  synced=true;
  const d=result.data;
  if (d&&typeof d.darkTxt==="string") {
    S.blondTxt=d.blondTxt||"";
    S.darkTxt=d.darkTxt;
    if (typeof d.small==="string")S.small=d.small;
    if (typeof d.special==="string"&&d.special)S.special=d.special;
    try {
      localStorage.setItem(KEY,JSON.stringify(S));
    } catch (e){}
  } else {
    await push();
  }
  return lists()!==before;
}
function save() {
  store.save();
  if (sync.enabled && synced) {
    clearTimeout(pt);
    pt = setTimeout(push, 1200);
  }
}
/* ---- short aliases (the code below and in the views uses these names) ---- */
const {
  parseTenths: num, formatTenths: fmt, escapeHtml: esc, cleanName: cl
}
= Format;
const {
  parseLines: parse, products: items, previousNames: prevSet, pendingProducts: pending, tareOf: tareFor, recordedProducts: shown
}
= Catalog;
const {
  fruitLines, finalParts, finalText
}
= Report;
const undo = (...args) => views.w.undo(...args);
const fruitInnerNew = (...args) => views.w.fruitInner(...args);
const fruitCard = (...args) => views.w.fruitCard(...args);
const bindFr = (...args) => views.w.bindFr(...args);
const orderCard = (...args) => views.w.orderCard(...args);
const bindFruit = (...args) => views.w.bindFruit(...args);
const bake = (...args) => views.w.bake(...args);
const views = {
  w: new WeighView(), f: new FinalView(), s: new SettingsView(), pin: new PinView()
};
/** Application shell: tabs, rendering and start-up. */
class WeighingApp {
  constructor(views) {
    this.views = views;
  }

  setTab(target) {
    if (target !== "s") unlocked = false;
    tab = target;
    armed = false;
    this.entering = true;
    document.querySelectorAll("nav button").forEach(b => b.classList.toggle("on", b.dataset.t === target));
    this.render();
  }

  render() {
    const root = $("#v");
    root.classList.toggle("weigh", tab === "w");
    if (tab === "s" && !unlocked) this.views.pin.render();
    else this.views[tab].render();
    // Entrance motion plays when a tab opens, not after every weighing.
    root.classList.remove("enter");
    if (this.entering) { void root.offsetWidth; root.classList.add("enter"); this.entering = false; }
  }

  start() {
    document.querySelectorAll("nav button").forEach(b => b.onclick = () => this.setTab(b.dataset.t));
    this.setTab("w");
    const refresh = () => pull().then(changed => {
      // Never redraw over a weight or a name that is being typed.
      const typing = [...document.querySelectorAll("#v input")].some(i => i.value || i === document.activeElement);
      if (changed && (tab === "w" || tab === "f") && !typing) render();
    });
    refresh();
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) refresh();
    });
  }
}
const app = new WeighingApp(views);
const viewW = () => views.w.render(), viewF = () => views.f.render(), viewS = () => views.s.render(), viewPin = () => views.pin.render();
const setTab = t => app.setTab(t), render = () => app.render();
app.start();
