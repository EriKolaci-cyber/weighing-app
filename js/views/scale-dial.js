"use strict";

/** The dial of the weighing screen: an arc of marks that follows the scale, with the tare and the net weight. */
class ScaleDial {
  static MARKS = 61;
  static SWEEP = 240; // degrees
  static RANGES = [2500, 5000, 10000, 20000, 50000, 100000]; // tenths of a gram

  static markup(tare) {
    const marks = Array.from({ length: ScaleDial.MARKS }, (_, i) => {
      const angle = -ScaleDial.SWEEP / 2 + i * ScaleDial.SWEEP / (ScaleDial.MARKS - 1);
      return `<line x1="160" y1="${i % 10 ? 26 : 18}" x2="160" y2="40" transform="rotate(${angle} 160 160)" style="--i:${i}"/>`;
    }).join("");
    return `<div class="dial idle" id="dial"><svg viewBox="0 0 320 250" aria-hidden="true">${marks}</svg>` +
      `<div class="read"><b>0</b><span>γρ. καθαρό</span></div>` +
      `<div class="scale-ends"><span>0</span><span class="tare">Απόβαρο ${isNaN(tare) ? "—" : Format.formatTenths(tare)} γρ.</span><span class="max">250</span></div></div>`;
  }

  /** The smallest range that fits the weight. */
  static rangeFor(gross) {
    return ScaleDial.RANGES.find(range => gross <= range) || gross;
  }

  constructor(element) {
    this.element = element;
    this.marks = [...element.querySelectorAll("line")];
    this.value = element.querySelector("b");
    this.max = element.querySelector(".max");
  }

  update(gross, tare) {
    const valid = gross > 0, net = gross - tare, range = ScaleDial.rangeFor(valid ? gross : 0);
    const position = weight => weight / range * (ScaleDial.MARKS - 1);
    this.element.classList.toggle("idle", !valid);
    this.element.classList.toggle("low", valid && !(net >= 0));
    this.marks.forEach((mark, i) => {
      const lit = valid && i <= position(gross);
      mark.setAttribute("class", !lit ? "" : i <= position(tare) ? "tare" : "net");
    });
    this.value.textContent = valid && net >= 0 ? Format.formatTenths(net) : "0";
    this.max.textContent = Format.formatTenths(range);
  }
}
