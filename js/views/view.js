"use strict";

/** Abstract base class of the screens shown in the main area. */
class View {
  constructor() {
    if (new.target === View) throw new TypeError("View is abstract and cannot be created directly");
  }

  /** The element every screen draws into. */
  get root() {
    return document.querySelector("#v");
  }

  /** Draws the screen and attaches its event handlers. Every concrete view must implement it. */
  render() {
    throw new Error(`${this.constructor.name} must implement render()`);
  }
}
