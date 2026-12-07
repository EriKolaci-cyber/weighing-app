"use strict";

/** Strategy contract for calculating a product container's tare weight. */
class TareStrategy {
  calculate(product, settings) {
    throw new Error(`${this.constructor.name} must implement calculate()`);
  }
}

/** Standard tare rules for blond products, including the small-container exception. */
class BlondTareStrategy extends TareStrategy {
  calculate(product, settings) {
    const smallContainers = String(settings.small || "")
      .split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
    return smallContainers.includes(product.name.toLowerCase())
      ? Format.parseTenths(settings.td)
      : Format.parseTenths(settings.tb);
  }
}

/** Standard and special-container tare rules for Dark products. */
class DarkTareStrategy extends TareStrategy {
  calculate(product, settings) {
    const specialContainers = String(settings.special || "")
      .split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
    const isSpecial = specialContainers.some(name => product.name.toLowerCase().includes(name));
    return Format.parseTenths(isSpecial ? settings.ts : settings.td);
  }
}

/** Strategy selector; keeps category-specific tare rules out of the catalog. */
class TarePolicy {
  static strategies = {
    B: new BlondTareStrategy(),
    D: new DarkTareStrategy()
  };

  static calculate(product, settings) {
    const strategy = this.strategies[product.g];
    if (!strategy) throw new RangeError(`Unknown product group: ${product.g}`);
    return strategy.calculate(product, settings);
  }
}
