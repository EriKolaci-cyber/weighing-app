/** Syncs the product lists with Firebase Realtime Database through its REST API. */
"use strict";

class FirebaseSync {
  /**
   * @param {string} databaseUrl  Realtime Database URL; empty disables syncing
   * @param {string} visitorId    private path segment, so every visitor of the demo has their own data
   */
  constructor(databaseUrl, visitorId) {
    this.databaseUrl = databaseUrl;
    this.visitorId = visitorId;
  }

  get enabled() { return Boolean(this.databaseUrl); }

  #endpoint() { return this.databaseUrl.replace(/\/$/, "") + "/demo/" + this.visitorId + ".json"; }

  /** Saves the payload. Errors are ignored: the app keeps working offline. */
  async push(payload) {
    if (!this.enabled) return;
    try {
      await fetch(this.#endpoint(), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } catch (e) { /* offline */ }
  }

  /** Returns { data } (data may be null for a new visitor) or undefined when disabled or unreachable. */
  async pull() {
    if (!this.enabled) return undefined;
    try {
      const response = await fetch(this.#endpoint());
      if (!response.ok) return undefined;
      return { data: await response.json() };
    } catch (e) { return undefined; }
  }
}
