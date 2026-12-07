"use strict";

/** Owns the weighing state, defaults and migration from earlier stored IDs. */
class WeighingStore {
  constructor(repository, defaults) {
    this.repository = repository;
    this.state = this.repository.load(defaults);
    this.#applyDefaults();
    this.#normalizeLegacyData();
  }

  #applyDefaults() {
    const state = this.state;
    if (!state.blondTxt || !state.blondTxt.trim()) state.blondTxt = DEFAULT_BLOND;
    if (!state.darkTxt || !state.darkTxt.trim()) state.darkTxt = DEFAULT_DARK;
    if (!state.mig) state.mig = ["m1", "m2", "m3", "m4"];
    if (state.small === undefined) state.small = "";
  }

  #normalizeLegacyData() {
    const state = this.state;
    try {
      const normalizeId = id => {
        const value = String(id);
        const separator = value.indexOf("|");
        return separator < 0 ? value : value.slice(0, separator + 1) + Format.cleanName(value.slice(separator + 1));
      };
      const normalizedRecords = {};
      for (const id in state.rec) normalizedRecords[normalizeId(id)] = state.rec[id];
      state.rec = normalizedRecords;
      state.hist.forEach(entry => { entry.id = normalizeId(entry.id); });
      state.fin.forEach(item => {
        item.id = normalizeId(item.id);
        item.name = Format.cleanName(item.name);
      });
      state.prev = state.prev.map(Format.cleanName);
    } catch (error) {
      // Preserve recoverable state and allow the app to start.
    }
  }

  save() {
    return this.repository.save(this.state);
  }
}

const DEFAULT_STATE = {
  blondTxt: "", darkTxt: "", tb: "38", td: "27,1", ts: "25,2",
  special: "Special A, Special B", rec: {}, hist: [], fin: [], prev: [],
  extras: [], last: {}, fruit: {}, first: "B"
};
