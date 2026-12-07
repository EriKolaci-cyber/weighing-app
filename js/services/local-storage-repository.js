"use strict";

/** Repository pattern: isolates browser persistence from application logic. */
class LocalStorageRepository {
  constructor(storage = window.localStorage, key = KEY) {
    this.storage = storage;
    this.key = key;
  }

  load(fallback) {
    try {
      const serialized = this.storage.getItem(this.key);
      return serialized ? { ...fallback, ...JSON.parse(serialized) } : { ...fallback };
    } catch (error) {
      return { ...fallback };
    }
  }

  save(state) {
    try {
      this.storage.setItem(this.key, JSON.stringify(state));
      return true;
    } catch (error) {
      return false;
    }
  }
}

