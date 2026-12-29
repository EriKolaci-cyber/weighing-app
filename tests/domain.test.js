"use strict";
let S; // the domain classes read the current state from this name, as in js/app.js
const DEFAULT_BLOND = "Default B", DEFAULT_DARK = "Default D";
const state = changes => {
  S = { ...DEFAULT_STATE, blondTxt: "B1 — 300 γρ.\nB2", darkTxt: "D1\nSHOT = 20,5",
    rec: {}, hist: [], fin: [], prev: [], extras: [], last: {}, fruit: {}, small: "", ...changes };
};
const names = list => list.map(p => p.name);

test("weights accept comma, dot, thousands and unit", () =>
  equal(["500,5", "500.5", "1.234,5", " 38 γρ. ", "0"].map(Format.parseTenths), [5005, 5005, 12345, 380, 0]));
test("text that is not a number is rejected", () =>
  equal(["", "abc", "50x", "1,2,3", null].map(s => isNaN(Format.parseTenths(s))), [true, true, true, true, true]));
test("weights are shown with a decimal comma", () => equal([5005, 380, -15].map(Format.formatTenths), ["500,5", "38", "-1,5"]));
test("special characters are escaped", () => equal(Format.escapeHtml(`<a b="c">'`), "&lt;a b=&quot;c&quot;&gt;&#39;"));

test("a product line can hold a previous weight", () => {
  const [p] = Catalog.parseLines("Product — 212,7 γρ.", "B");
  equal([p.id, p.name, p.fixed, p.pv], ["B|Product", "Product", null, 2127]);
});
test("a product line can hold a fixed weight", () => equal(Catalog.parseLines("SHOT = 20,5", "D")[0].fixed, 205));
test("the starting category can change", () => {
  state({ first: "D" }); equal(names(Catalog.products()), ["D1", "SHOT", "B1", "B2"]);
});

test("each category uses its own tare", () => {
  state(); equal([{ g: "B", name: "B1" }, { g: "D", name: "D1" }].map(p => Catalog.tareOf(p)), [380, 271]);
});
test("small and special containers use their exceptions", () => {
  state({ small: "B2", special: "Special" });
  equal([{ g: "B", name: "b2" }, { g: "D", name: "Special X" }].map(p => Catalog.tareOf(p)), [271, 252]);
});
test("an unknown category is an error", () => { state(); throws(() => TarePolicy.calculate({ g: "Z", name: "" }, S)); });

test("recorded and finished products leave the queue", () => {
  state({ rec: { "B|B1": 100 }, fin: [{ id: "D|D1", name: "D1" }] });
  equal(names(Catalog.pendingProducts()), ["B2", "SHOT"]);
});
test("products that ran out on an earlier day stay out", () => {
  state({ prev: ["b1"] }); equal(names(Catalog.pendingProducts()), ["B2", "D1", "SHOT"]);
});
test("a product that ran out returns once it is weighed", () => {
  state({ prev: ["B1"], rec: { "B|B1": 100 } }); equal(names(Catalog.activeProducts()).includes("B1"), true);
});

test("the report shows weights and large differences", () => {
  state({ rec: { "B|B1": 2500, "D|D1": 900 } });
  const lines = Report.finalText().split("\n");
  equal(lines.slice(0, 5), ["Ξανθά", "B1 — 250 γρ. (-50)", "", "Dark", "D1 — 90 γρ."]);
});
test("an empty day has no report", () => { state(); equal(Report.finalText(), ""); });
test("the report includes the fruit checklist", () => {
  state({ fruit: { fr: "Ναι", rana: "2" } });
  equal(Report.finalText().includes("Έτοιμα φρούτα: ναι — ανανάς: 2, γκρέιπφρουτ: 0"), true);
});

test("the store fills missing lists and migrates old ids", () => {
  const saved = { ...DEFAULT_STATE, rec: { "B|B1 — 300 γρ.": 10 }, hist: [], fin: [], prev: ["B2 — 5 γρ."] };
  const store = new WeighingStore({ load: () => saved, save: () => true }, DEFAULT_STATE);
  equal([store.state.blondTxt, store.state.rec, store.state.prev], ["Default B", { "B|B1": 10 }, ["B2"]]);
});
